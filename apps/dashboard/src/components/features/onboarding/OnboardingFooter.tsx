import moment from "moment";

export function OnboardingFooter() {
  return (
    <footer className="py-6 text-center text-xs text-muted-foreground z-10">
      Ordexe Platform &copy; {moment().year()} &bull; Meta Oriented
      Commerce
    </footer>
  );
}
