"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";

export default function FormsRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/operator");
  }, [router]);

  return (
    <div className="clay-card p-10">
      <Spinner label="Redirecting to Dashboard…" />
    </div>
  );
}
