import TargetOperatorClient from "@/components/target/TargetOperatorClient";
import LogoutButton from "./LogoutButton";

export default function TargetNewPage() {
  return (
    <>
      <TargetOperatorClient />
      <a
        href="/target/new/inbox"
        className="fixed bottom-5 right-32 z-50 rounded-full border border-white/10 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-lg backdrop-blur transition hover:border-pink-400/40 hover:text-pink-300"
      >
        Instagram xabarlar
      </a>
      <LogoutButton />
    </>
  );
}
