export default function Home() {
  return (
    <section className='mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center gap-4'>
      <h1 className='text-3xl font-bold tracking-tight'>TechStuff Assessment</h1>
      <p className='text-base text-gray-700'>
        Open the Pokemon table implementation at <code className='rounded bg-gray-200 px-1 py-0.5'>/poke</code>.
      </p>
      <a
        href='/poke'
        className='rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700'
      >
        Go to Pokemon Table
      </a>
    </section>
  );
}
