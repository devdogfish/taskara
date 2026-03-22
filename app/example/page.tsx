import prisma from "@/lib/prisma";

export default async function ExamplePage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id} className="border rounded p-3">
            <span className="font-medium">{user.name ?? "(no name)"}</span>
            <span className="text-gray-500 ml-2">{user.email}</span>
          </li>
        ))}
      </ul>
      {users.length === 0 && (
        <p className="text-gray-500">No users yet. Run the seed script.</p>
      )}
    </main>
  );
}
