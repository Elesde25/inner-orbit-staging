"use client";

import { useEffect, useRef } from "react";
import { mountTarot } from "./tarot.js";

export default function TarotClient({ markup }: { markup: string }) {
  const chamber = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chamber.current) mountTarot(chamber.current);
  }, [markup]);

  return <div ref={chamber} className="tarot-chamber" dangerouslySetInnerHTML={{ __html: markup }} />;
}
