import AuthForm from "./_components/auth-form";

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  const { error } = await searchParams;

  return (
    <main className="grid place-items-center">
      <section className="grid gap-4 p-6">
        <h1 className="text-2xl font-bold">Login</h1>
        <AuthForm googleError={typeof error === "string" ? error : undefined} />
      </section>
    </main>
  );
}
