import { textureCss } from "@/content/pixels";
import { Game } from "@/components/game/Game";

export default function Home() {
  return (
    <>
      {/* every block texture, defined once as .tex-<name> */}
      <style dangerouslySetInnerHTML={{ __html: textureCss() }} />
      <main id="main">
        <Game />
      </main>
    </>
  );
}
