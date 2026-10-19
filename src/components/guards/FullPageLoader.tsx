import Image from "next/image";

/**
 * Full-page loading skeleton with the Ordexe logo.
 * Shown while auth state is being verified by the guard components.
 * This prevents the flash of unauthorized content (FOUC).
 */
export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-pulse flex flex-col items-center gap-6">
        <Image 
          src="/images/logo/logo.svg" 
          alt="Ordexe Loading" 
          width={60} 
          height={60} 
          className="opacity-80"
          loading="eager"
        />
        <div className="h-1.5 w-32 bg-primary/20 rounded-full overflow-hidden relative">
          <div className="absolute top-0 left-0 h-full w-1/2 bg-primary rounded-full animate-[slide_1.5s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
}
