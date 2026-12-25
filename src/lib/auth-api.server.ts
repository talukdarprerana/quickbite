export async function getLovableAuthUser() {
  return null;
}

export async function handleLovableAuthRequest(_request: Request) {
  return new Response(JSON.stringify({ error: "Auth disabled locally" }), {
    status: 501,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  getLovableAuthUser,
  handleLovableAuthRequest,
};