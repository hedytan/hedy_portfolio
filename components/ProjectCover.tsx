import Image from "next/image";
import "./project-cover.css";

function Phone({ src, secondary = false }: { src: string; secondary?: boolean }) {
  return <span className={`cover-phone${secondary ? " cover-phone-secondary" : ""}`}>
    <Image src={src} alt="" fill sizes="(max-width:650px) 100px, 180px" />
  </span>;
}

/** Shared artwork keeps the intro and project gallery visually consistent. */
export default function ProjectCover({ slug }: { slug: string }) {
  return <span className={`project-cover cover-${slug}`} aria-hidden="true">
    {slug === "resonance" && <>
      <Phone src="/resonance/screens/feed.jpeg" secondary />
      <Phone src="/resonance/screens/moment.jpeg" />
    </>}
    {slug === "fitsapp" && <Image className="cover-render" src="/project-covers/fitsapp-iphone-cutout.png" alt="" fill sizes="(max-width:650px) 45vw, 360px" />}
    {slug === "mind-the-gap" && <Image className="cover-render" src="/project-covers/vent-machine-cutout.png" alt="" fill sizes="(max-width:650px) 45vw, 360px" />}
    {slug === "job-buddy" && <Image className="cover-render" src="/project-covers/job-buddy-cutout.png" alt="" fill sizes="(max-width:650px) 45vw, 360px" />}
    {slug === "keyboard-research" && <Image className="cover-render" src="/project-covers/typing-hands-cutout.png" alt="" fill sizes="(max-width:650px) 45vw, 360px" />}
  </span>;
}
