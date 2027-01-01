import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import type { Note } from "../src/types/note.js";

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Test server did not bind to a TCP port");
  }

  baseUrl = `http://127.0.0.1:${address.port}/api/notes`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
});

function isNote(value: unknown): value is Note {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "content" in value &&
    typeof value.content === "string" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
  );
}

function parseNote(value: unknown): Note {
  if (!isNote(value)) {
    throw new TypeError("Response did not contain a note");
  }
  return value;
}

async function readJson(response: Response): Promise<unknown> {
  return response.json();
}

async function createTestNote(createdIds: Set<string>): Promise<Note> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Test note", content: "Test content" }),
  });
  assert.equal(response.status, 201);

  const note = parseNote(await readJson(response));
  createdIds.add(note.id);
  return note;
}

async function cleanupNotes(createdIds: Set<string>): Promise<void> {
  for (const id of createdIds) {
    const response = await fetch(`${baseUrl}/${id}`, { method: "DELETE" });
    assert.ok(
      response.status === 200 || response.status === 404,
      `Cleanup failed for note ${id}: HTTP ${response.status}`,
    );
  }
}

function apiTest(
  name: string,
  run: (createdIds: Set<string>) => Promise<void>,
): void {
  test(name, async () => {
    const createdIds = new Set<string>();
    try {
      await run(createdIds);
    } finally {
      await cleanupNotes(createdIds);
    }
  });
}

apiTest("GET /api/notes returns created notes", async (createdIds) => {
  const created = await createTestNote(createdIds);
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);

  const notes: unknown = await readJson(response);
  assert.ok(Array.isArray(notes));
  assert.ok(notes.some((note: unknown) => isNote(note) && note.id === created.id));
});

apiTest("GET /api/notes/:id returns the requested note", async (createdIds) => {
  const created = await createTestNote(createdIds);
  const response = await fetch(`${baseUrl}/${created.id}`);
  assert.equal(response.status, 200);
  assert.deepEqual(await readJson(response), created);
});

apiTest("POST /api/notes creates a note", async (createdIds) => {
  const created = await createTestNote(createdIds);
  assert.ok(created.id);
  assert.equal(created.title, "Test note");
  assert.equal(created.content, "Test content");
  assert.ok(Number.isFinite(Date.parse(created.createdAt)));
  assert.equal(created.updatedAt, created.createdAt);
});

apiTest("PATCH /api/notes/:id updates a note", async (createdIds) => {
  const created = await createTestNote(createdIds);
  await new Promise((resolve) => setTimeout(resolve, 2));
  const response = await fetch(`${baseUrl}/${created.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Updated title" }),
  });

  assert.equal(response.status, 200);
  const updated = parseNote(await readJson(response));
  assert.equal(updated.title, "Updated title");
  assert.equal(updated.content, created.content);
  assert.notEqual(updated.updatedAt, created.updatedAt);
});

apiTest("DELETE /api/notes/:id removes a note", async (createdIds) => {
  const created = await createTestNote(createdIds);
  const response = await fetch(`${baseUrl}/${created.id}`, { method: "DELETE" });

  assert.equal(response.status, 200);
  assert.deepEqual(await readJson(response), { message: "Note deleted" });

  const lookup = await fetch(`${baseUrl}/${created.id}`);
  assert.equal(lookup.status, 404);
});

test("POST /api/notes rejects invalid bodies", async () => {
  for (const body of [
    { content: "Missing title" },
    { title: "", content: "Empty title" },
    { title: 42, content: "Numeric title" },
    { title: "Valid title", content: "Valid content", extra: true },
  ]) {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, 400);
    const result: unknown = await readJson(response);
    assert.ok(
      typeof result === "object" &&
        result !== null &&
        "error" in result &&
        result.error === "Validation failed" &&
        "details" in result &&
        Array.isArray(result.details),
    );
  }
});

test("PATCH /api/notes/:id rejects invalid bodies", async () => {
  const id = randomUUID();
  for (const body of [{}, { content: 42 }, { title: "Valid", extra: true }]) {
    const response = await fetch(`${baseUrl}/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, 400);
    const result: unknown = await readJson(response);
    assert.ok(
      typeof result === "object" &&
        result !== null &&
        "error" in result &&
        result.error === "Validation failed" &&
        "details" in result &&
        Array.isArray(result.details),
    );
  }
});

test("POST /api/notes returns 400 for malformed JSON", async () => {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"title":',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await readJson(response), {
    error: "Malformed JSON request body",
  });
});

test("missing note IDs return 404", async () => {
  const id = randomUUID();
  const response = await fetch(`${baseUrl}/${id}`);
  assert.equal(response.status, 404);
  assert.deepEqual(await readJson(response), { error: "Note not found" });
});
