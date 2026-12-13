import { Navbar } from "@/components/shared/navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-dvh px-4 py-10 text-white sm:px-6 lg:px-8">
        <h1>Welcome to the Home Page</h1>
      </main>
    </>
  );
}
