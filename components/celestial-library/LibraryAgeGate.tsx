"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { underageDestination, readLibraryAgeChoice, saveLibraryAgeChoice, type LibraryAgeChoice } from "./libraryAgeChoice";

const LibraryHost = lazy(() => import("./LibraryHost"));
export default function LibraryAgeGate() {
  const [choice, setChoice] = useState<LibraryAgeChoice | null | "loading">("loading");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const saved = readLibraryAgeChoice();
    if (saved === "no") window.location.replace(underageDestination);
    setChoice(saved);
  }, []);

  const answer = useCallback((value: LibraryAgeChoice) => {
    saveLibraryAgeChoice(value);
    setChoice(value);
    if (value === "no") window.location.replace(underageDestination);
  }, []);

  useEffect(() => {
    const prompt = dialog.current;
    if (choice !== null || !prompt) return;
    const leave = () => answer("no");
    prompt.addEventListener("close", leave);
    if (!prompt.open) prompt.showModal();
    return () => prompt.removeEventListener("close", leave);
  }, [answer, choice]);

  if (choice === "yes") {
    return <Suspense fallback={<p className="library-age-loading" role="status">Opening the Library…</p>}>
      <LibraryHost />
    </Suspense>;
  }

  return <main className="library-age-screen">
    {choice === "loading" && <p className="library-age-loading" role="status">Opening the Library…</p>}
    {choice === null && <dialog ref={dialog} className="library-age-card" aria-labelledby="library-age-title">
      <p className="library-age-kicker">✧ Celestial Library</p>
      <h1 id="library-age-title">Are you 18 or older?</h1>
      <div className="library-age-actions">
        <button type="button" onClick={() => answer("yes")}>Yes</button>
        <button type="button" onClick={() => answer("no")} autoFocus>No</button>
      </div>
    </dialog>}
    {choice === "no" && <p className="library-age-loading"><a href={underageDestination}>Continue</a></p>}
  </main>;
}
