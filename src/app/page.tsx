import Link from "next/link";
import { ArrowRight, AudioLines, PenLine, MessagesSquare } from "lucide-react";
import { Brand } from "@/components/ui";
import { Landscape } from "@/components/landscape";
const features = [
  {
    icon: AudioLines,
    title: "Dengarkan nadanya",
    text: "Putar contoh pelafalan dengan kecepatan normal atau lambat lewat suara Mandarin perangkatmu.",
  },
  {
    icon: MessagesSquare,
    title: "Latih percakapan",
    text: "Coba dialog sehari-hari, rekam suaramu, lalu dengarkan lagi bagian yang ingin kamu perbaiki.",
  },
  {
    icon: PenLine,
    title: "Tulis dari ingatan",
    text: "Ikuti arah goresan Hanzi di layar. Saat sudah hafal, sembunyikan panduannya dan coba lagi.",
  },
];
export default function Landing() {
  return (
    <div className="landing">
      <header>
        <Link href="/">
          <Brand />
        </Link>
        <nav>
          <Link className="button ghost small" href="/login">
            Masuk / Log in
          </Link>
        </nav>
      </header>
      <main id="main">
        <section className="landing-hero">
          <div>
            <span className="eyebrow">Mandarin untuk pemula</span>
            <h1>
              Mulai dari halo.
              <br />
              <em>Lanjut ngobrol.</em>
            </h1>
            <p>
              Belajar Mandarin lewat dialog pendek, dari menyapa teman baru
              sampai memesan makan siang. Pilih penjelasan dalam bahasa
              Indonesia atau Inggris.
            </p>
            <Link className="button" href="/register">
              Mulai belajar <ArrowRight size={18} />
            </Link>
          </div>
          <Landscape greeting />
        </section>
        <section className="landing-features">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <Icon />
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </section>
      </main>
      <footer>
        <Link href="/privacy">Privasi</Link>
        <Link href="/terms">Ketentuan</Link>
        <span>
          Materi pemula menunggu tinjauan ahli bahasa dan belum dipetakan ke HSK
          resmi.
        </span>
      </footer>
    </div>
  );
}
