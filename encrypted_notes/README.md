# Encrypted Notes

A simple application where users can create, view, edit, and delete notes.

## Goal

Learn Git, HTTP, Node.js, Express, MongoDB, and encryption by building this application step by step.

# Encrypted Notes

A secure notes application built with Node.js and Express. The goal is to learn and implement secure data handling, encryption, and REST API development step by step.

## Current Progress

**Milestone 1: Express Setup** — Completed

- [x] Initialize project using pnpm
- [x] Install Express
- [x] Configure Nodemon for development
- [x] Set up ES Modules
- [x] Create basic Express application
- [x] Start the HTTP server
- [x] Create a basic GET endpoint
- [ ] Implement Notes REST API
- [ ] Add request validation and error handling
- [ ] Implement cryptographic operations
- [ ] Add encrypted note storage

## Tech Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Package Manager:** pnpm
- **Development:** Nodemon
- **Module System:** ES Modules (ESM)

## Project Structure

```text
encrypted_notes/
├── src/
│   ├── app.js
│   └── server.js
├── .gitignore
├── package.json
├── pnpm-lock.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- pnpm
- MongoDB (running locally or accessible through a MongoDB URI)

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd encrypted_notes
```

Install dependencies:

```bash
pnpm install
```

### Configure MongoDB

The server connects to `mongodb://127.0.0.1:27017/encrypted_notes` by default.
To use another MongoDB instance, create a `.env` file in the project root and
set `MONGODB_URI` to its connection string, for example:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/encrypted_notes
PORT=3000
```

MongoDB creates the database when the first note is saved.

### Run Development Server

```bash
pnpm dev
```

### Run Production Server

```bash
pnpm start
```

After MongoDB connects, the server runs at:

`http://localhost:3000`

## Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |

### Test the API

```bash
curl.exe http://localhost:3000/
```

## Learning Objectives

This project is being developed incrementally to understand:

- Git and collaborative development
- HTTP methods, status codes, and headers
- REST API design
- Request and response handling
- Node.js and Express architecture
- Cryptographic fundamentals
- Secure note encryption and decryption

## Development Philosophy

Build incrementally, understand each concept, implement it, and test it before moving to the next stage.

**Current focus:** Express fundamentals and REST API development.