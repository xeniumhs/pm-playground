type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

const response = await fetch(
  "https://jsonplaceholder.typicode.com/posts/1"
);

const post = (await response.json()) as Post;

console.log("Status:", response.status);
console.log("Post:", post);
export {};