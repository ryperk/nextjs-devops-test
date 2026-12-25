import { Suspense } from "react";
import Image from "next/image";
import DateComponent from "./components/DateComponent";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center gap-3 py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert h-5 w-[100px]"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <h1 className="text-3xl font-bold">Succesfully deployed!</h1>
        <Suspense fallback={<p>Loading current date and time client-side...</p>}>
          <DateComponent />
        </Suspense>
      </main>
    </div>
  );
}
