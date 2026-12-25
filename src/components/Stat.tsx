export default function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="card p-5">
      <p className="text-gray-600">{label}</p>
      <p className="sign-type mt-1 truncate text-2xl sm:text-3xl">{children}</p>
    </div>
  );
}
