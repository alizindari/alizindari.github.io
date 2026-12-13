import localsgd_nips from '@/assets/papers/localsgd_nips.svg';
import decoupled_icml from '@/assets/papers/decoupled.svg';
import localsgd_colt from '@/assets/papers/localsgd_colt.svg';
import localsgd_opt from '@/assets/papers/localised_opt.svg';
import gan from '@/assets/papers/gan.svg';
import bifurcated from '@/assets/papers/bifurcated.svg';
import adaptationRetention from '@/assets/papers/adaptation_retention.svg';
import learningWhenToAdapt from '@/assets/papers/learning_when_to_adapt.svg';
import loraFullFineTuning from '@/assets/papers/lora_full_finetuning.svg';
import diselPoster from '@/files/posters/poster_disel.pdf';
import loraPoster from '@/files/posters/poster_lora.pdf';
import { getDocumentViewerUrl } from '@/lib/documentViewer';
import { Expand, FileDown, Github, Presentation } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './ui/dialog';
import AcademicTemplateLink from './AcademicTemplateLink';
import YearArchive from './YearArchive';

type Publication = {
  id: number;
  title: string;
  authors: string;
  venue: string;
  year: string;
  image: string;
  figureAlt: string;
  abstract: string;
  pdf: string;
  poster?: string;
  github?: string;
};

const PublicationsPage = () => {
  const publications: Publication[] = [
    {
      id: 9,
      title: "Theory of Adaptation and Retention",
      authors: "A.Zindari, R.Mulayoff, B.Loureiro, S.U.Stich",
      venue: "arXiv preprint",
      year: "2026",
      image: adaptationRetention,
      figureAlt: "Overlapping pre-training and fine-tuning distributions and the corresponding optimal gate.",
      abstract: "When can a model learn a new task without forgetting what it learned during pre-training? In a linear prediction model, we show how overlap between the two data distributions limits what any fine-tuning method can achieve. We then give conditions under which an input-dependent gate can learn when to apply a fixed correction using only fine-tuning data.",
      pdf: "https://arxiv.org/pdf/2612.07568"
    },
    {
      id: 8,
      title: "Learning When to Adapt",
      authors: "A.Zindari, X.Jiang, R.Mulayoff, S.Stich",
      venue: "arXiv preprint",
      year: "2026",
      image: learningWhenToAdapt,
      figureAlt: "Two inputs activate different diagonal gates in a low-rank adapter.",
      abstract: "This paper introduces DISeL, a dynamic input-sensitive LoRA method that gates rank-one components depending on the input. The goal is to adapt on fine-tuning data while preserving pretrained behavior elsewhere, reducing forgetting without giving up competitive task performance.",
      pdf: "https://arxiv.org/pdf/2605.19028",
      poster: diselPoster,
      github: "https://github.com/alizindari/DISeL"
    },
    {
      id: 7,
      title: "LoRA vs. Full Fine-Tuning: A Theoretical Perspective",
      authors: "A.Zindari, R.Mulayoff, S.Stich",
      venue: "arXiv preprint",
      year: "2026",
      image: loraFullFineTuning,
      figureAlt: "A full-rank update and a LoRA factorization with their singular value spectra.",
      abstract: "This paper compares LoRA and full fine-tuning through a linear regression model and studies when low-rank adaptation can generalize better. The analysis highlights how task mismatch, rank, and sample regime shape the tradeoff between expressivity and test performance.",
      pdf: "https://arxiv.org/pdf/2605.19018",
      poster: loraPoster,
      github: "https://github.com/alizindari/lora-vs-fft"
    },
    {
      id: 6,
      title: "Revisiting Consensus Error: A Fine-grained Analysis of Local SGD under Second-order Data Heterogeneity",
      authors: "K.K.Patel, A.Zindari, S.Stich, L.Wang",
      venue: "Advances in Neural Information Processing Systems (NeurIPS)",
      year: "2025",
      image: localsgd_nips,
      figureAlt: "Three local SGD trajectories diverge before synchronizing at their average.",
      abstract: "We establish upper and lower bounds for Local SGD under second-order data heterogeneity and third-order smoothness. The results show how Local SGD can interpolate between heterogeneous and homogeneous regimes while remaining communication-efficient.",
      pdf: "https://openreview.net/pdf?id=u1QFeoxnhW"
    },
    {
      id: 5,
      title: "Decoupled SGDA for Games with Intermittent Strategy Communication",
      authors: "A.Zindari, P.Yazdkhasti, A.Rodomanov, T.Chavdarova, S.Stich",
      venue: "International Conference on Machine Learning (ICML)",
      year: "2025",
      image: decoupled_icml,
      figureAlt: "Two players take independent local steps between strategy exchanges.",
      abstract: "We introduce Decoupled SGDA, a novel adaptation of Stochastic Gradient Descent Ascent (SGDA) tailored for multiplayer games with intermittent strategy communication. Our method is capable of achieving communication acceleration in weakly coupled games.",
      pdf: "https://arxiv.org/pdf/2501.14652"
    },
    {
      id: 4,
      title: "The Limits and Potentials of Local SGD for Distributed Heterogeneous Learning with Intermittent Communication",
      authors: "K.K.Patel, M.Glasgow, A.Zindari, L.Wang, S.Stich, Z.Cheng, N.Joshi, N.Srebro",
      venue: "Conference on Learning Theory (COLT)",
      year: "2024",
      image: localsgd_colt,
      figureAlt: "The local SGD fixed point is offset from the global optimum.",
      abstract: "We analyze the theoretical limits and potentials of Local SGD in distributed heterogeneous learning settings with intermittent communication. Our work provides new convergence guarantees and insights into the effectiveness of this popular distributed optimization method.",
      pdf: "https://arxiv.org/pdf/2405.11667"
    },
    {
      id: 3,
      title: "On the Convergence of Local SGD Under Third-Order Smoothness and Hessian Similarity",
      authors: "A.Zindari, R.Luo, S.Stich",
      venue: "Opt4ML workshop @ NeurIPS",
      year: "2023",
      image: localsgd_opt,
      figureAlt: "An objective and its second-order approximation coincide near the expansion point.",
      abstract: "This paper investigates the convergence properties of Local SGD under third-order smoothness assumptions and Hessian similarity conditions, providing theoretical insights into distributed optimization in non-convex settings.",
      pdf: "https://opt-ml.org/papers/2023/paper51.pdf"
    },
    {
      id: 2,
      title: "Segmentation of Lungs COVID Infected Regions by Attention Mechanism and Synthetic Data",
      authors: "P.Yazdekhasty, A.Zindari, Z.Nabizadeh-ShahreBabak, P.Khadivi, N.Karimi, S.Samavi",
      venue: "Workshop paper (arXiv preprint)",
      year: "2021",
      image: gan,
      figureAlt: "Real and synthetic CT slices feed an attention model that produces a lung infection mask.",
      abstract: "We propose an attention-based approach for segmenting COVID-19 infected regions in lung CT images, enhanced with synthetic data generation techniques to improve model robustness and accuracy.",
      pdf: "https://arxiv.org/pdf/2108.08895"
    },
    {
      id: 1,
      title: "Bifurcated Autoencoder for Segmentation of COVID-19 Infected Regions in CT Images",
      authors: "P.Yazdekhasty, A.Zindari, Z.Nabizadeh-ShahreBabak, R.Roshandel, P.Khadivi, N.Karimi, S.Samavi",
      venue: "Workshop paper (arXiv preprint)",
      year: "2020",
      image: bifurcated,
      figureAlt: "A shared encoder branches into two decoders for lung and infection segmentation.",
      abstract: "This work introduces a bifurcated autoencoder architecture specifically designed for accurate segmentation of COVID-19 infected regions in CT images, demonstrating improved performance over traditional approaches.",
      pdf: "https://arxiv.org/pdf/2011.00631"
    }
  ];

  const renderAuthors = (authors: string) => {
    const namePattern = /(A\. ?Zindari|Ali Zindari)/g;

    return authors.split(namePattern).map((part, index) => (
      /^(A\. ?Zindari|Ali Zindari)$/.test(part) ? (
        <span key={index} className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4">
          {part}
        </span>
      ) : part
    ));
  };

  return (
    <div className="publications-page times-page min-h-screen">
      <div className="site-container site-page-content">
        <div className="page-heading text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-foreground mb-3 sm:mb-4">
            Publications
          </h1>
          <AcademicTemplateLink />
        </div>

        <YearArchive entries={publications}>
          {(pub) => (
            <article key={pub.id} className="archive-entry">
              <header className="archive-entry-heading">
                <h3>
                  <a
                    href={pub.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="decoration-1 underline-offset-4 hover:text-primary hover:underline focus-visible:underline"
                  >
                    {pub.title}
                  </a>
                </h3>
                <p className="mb-2 break-words text-sm text-muted-foreground">
                  {renderAuthors(pub.authors)}
                </p>

                <p className="text-sm font-medium text-primary sm:text-base">
                  {pub.venue}
                </p>
              </header>
              <div className="archive-entry-body">
                <p className="mb-4 text-base leading-relaxed text-foreground">
                  {pub.abstract}
                </p>

                <div className="paper-actions flex flex-wrap items-center gap-3">
                  <a
                    href={pub.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <FileDown size={17} strokeWidth={1.9} aria-hidden="true" />
                    PDF
                  </a>
                  {pub.poster && (
                    <a
                      href={getDocumentViewerUrl(pub.poster, `${pub.title} Poster`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-4 text-sm font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/10"
                    >
                      <Presentation size={17} strokeWidth={1.9} aria-hidden="true" />
                      Poster
                    </a>
                  )}
                  {pub.github && (
                    <a
                      href={pub.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-primary"
                    >
                      <Github size={17} strokeWidth={1.9} aria-hidden="true" />
                      GitHub
                    </a>
                  )}
                </div>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="archive-figure paper-figure"
                    aria-label={`Enlarge figure for ${pub.title}`}
                    title="Enlarge figure"
                  >
                    <img className="h-full w-full object-contain" src={pub.image} alt={pub.figureAlt} loading="lazy" />
                    <Expand size={16} aria-hidden="true" />
                  </button>
                </DialogTrigger>
                <DialogContent className="personal-site paper-preview" aria-describedby={undefined}>
                  <DialogTitle className="pr-10 text-lg leading-snug tracking-normal">{pub.title}</DialogTitle>
                  <img className="w-full" src={pub.image} alt={pub.figureAlt} />
                </DialogContent>
              </Dialog>
            </article>
          )}
        </YearArchive>
      </div>
    </div>
  );
};

export default PublicationsPage;
