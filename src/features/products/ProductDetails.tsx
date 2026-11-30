import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Image as ImageIcon,
  Phone,
  Play,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ButtonLink } from "../../components/Button";
import { Container } from "../../components/Container";
import { wholesalePhones } from "../contacts/wholesalePhones";
import { ProductCard } from "./ProductCard";
import { useHydratedProducts } from "./productHydrationContext";
import { productRepository } from "./productRepository";
import type { Product } from "./productTypes";
import { showcaseImages } from "./showcaseImages";
import { VideoInstructionDialog } from "./VideoInstructionDialog";

type ProductDetailsState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | {
      status: "ready";
      product: Product;
      relatedProducts: readonly Product[];
    };

type ProductDetailsProps = {
  slug: string | undefined;
  notFound: ReactNode;
};

export function ProductDetails({ slug, notFound }: ProductDetailsProps) {
  const initialProducts = useHydratedProducts();
  const [videoOpen, setVideoOpen] = useState(false);
  const videoButtonRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<ProductDetailsState>(() => {
    if (!initialProducts) return { status: "loading" };
    const product = initialProducts.find((item) => item.slug === slug);
    if (!product) return { status: "not-found" };
    const relatedSlugs = new Set(product.relatedProductSlugs ?? []);
    return {
      status: "ready",
      product,
      relatedProducts: initialProducts.filter((item) => item.slug !== slug && relatedSlugs.has(item.slug)),
    };
  });

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const product = slug ? await productRepository.getBySlug(slug) : null;
        if (!active) return;
        if (!product) {
          setState({ status: "not-found" });
          return;
        }

        const relatedSlugs = [
          ...new Set(product.relatedProductSlugs ?? []),
        ].filter((relatedSlug) => relatedSlug !== product.slug);
        const relatedProducts = (
          await Promise.all(
            relatedSlugs.map((relatedSlug) =>
              productRepository.getBySlug(relatedSlug),
            ),
          )
        ).filter((related): related is Product => related !== null);

        if (active) setState({ status: "ready", product, relatedProducts });
      } catch {
        if (active) setState({ status: "error" });
      }
    }

    void loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  if (state.status === "not-found") return notFound;

  if (state.status === "loading" || state.status === "error") {
    return (
      <section className="py-16">
        <Container>
          {state.status === "error" ? (
            <h1 aria-live="assertive" className="text-xl font-semibold text-brand-bronze">
              Не удалось загрузить информацию о продукте.
            </h1>
          ) : (
            <>
              <h1 className="sr-only">Информация о продукте</h1>
              <p role="status" className="text-brand-graphite">
                Загрузка информации о продукте…
              </p>
            </>
          )}
          {state.status === "error" && (
            <ButtonLink to="/catalogue" variant="bronze" className="mt-6">
              <ArrowLeft aria-hidden="true" size={18} />
              Вернуться в каталог
            </ButtonLink>
          )}
        </Container>
      </section>
    );
  }

  const { product, relatedProducts } = state;
  const detailImage = product.image
    ? (showcaseImages[product.slug as keyof typeof showcaseImages] ?? product.image)
    : null;
  const hasProductFacts = Boolean(
    product.composition || product.application,
  );

  return (
    <>
      <section className="bg-brand-cream py-10 sm:py-16">
        <Container>
          <nav
            aria-label="Хлебные крошки"
            className="text-sm text-brand-graphite"
          >
            <Link
              to="/catalogue"
              className="rounded-sm text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
            >
              Каталог
            </Link>
            <span aria-hidden="true" className="mx-2 text-brand-bronze">
              /
            </span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="mt-8 max-w-4xl sm:mt-10">
            <span
              aria-hidden="true"
              className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
            />
            <h1 className="text-5xl font-medium tracking-tight text-brand-bronze sm:text-6xl lg:text-7xl">
              {product.name}
            </h1>
            {product.description && (
              <p className="mt-5 max-w-3xl text-lg leading-8 text-brand-graphite sm:text-xl">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
            <div className="flex min-h-[300px] items-center justify-center sm:min-h-[420px]">
              {detailImage ? (
                <img
                  src={detailImage.src}
                  alt={product.image?.alt ?? product.name}
                  width={detailImage.width}
                  height={detailImage.height}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="max-h-[440px] w-full max-w-[600px] object-contain mix-blend-multiply"
                />
              ) : (
                <ImageIcon
                  aria-hidden="true"
                  className="text-brand-bronze/40"
                  size={48}
                  strokeWidth={1.25}
                />
              )}
            </div>

            <div className="min-w-0">
              {(product.purpose || product.keyFact) && (
                <dl className="divide-y divide-brand-bronze/20 border-y border-brand-bronze/20">
                  {product.purpose && (
                    <div className="py-5 sm:py-6">
                      <dt className="text-xs font-bold tracking-widest text-brand-bronze uppercase">
                        Назначение
                      </dt>
                      <dd className="mt-2 text-base leading-7 text-brand-graphite sm:text-lg">
                        {product.purpose}
                      </dd>
                    </div>
                  )}
                  {product.keyFact && (
                    <div className="py-5 sm:py-6">
                      <dt className="text-xs font-bold tracking-widest text-brand-bronze uppercase">
                        {product.keyFact.label}
                      </dt>
                      <dd className="mt-2 text-base leading-7 text-brand-graphite sm:text-lg">
                        {product.keyFact.value}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              {(product.instruction || product.video) && (
                <div className="mt-7 flex flex-col items-start gap-3">
                  <h2 className="text-xs font-bold tracking-widest text-brand-bronze uppercase">
                    Документация
                  </h2>
                  {product.instruction && (
                    <a
                      href={product.instruction.href}
                      aria-label={`Открыть инструкцию к продукту «${product.name}» (PDF)`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-bronze px-5 text-sm font-semibold text-brand-white motion-safe:transition-colors hover:bg-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite sm:w-64"
                    >
                      <FileText aria-hidden="true" size={18} />
                      Инструкция PDF
                    </a>
                  )}
                  {product.video && (
                    <button
                      ref={videoButtonRef}
                      type="button"
                      onClick={() => setVideoOpen(true)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
                    >
                      <Play aria-hidden="true" size={18} />
                      Смотреть видеоинструкцию
                    </button>
                  )}
                </div>
              )}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-brand-bronze/20 pt-5">
                <p className="text-base font-semibold text-brand-bronze">
                  Цена по запросу
                </p>
                <Link
                  to="/gde-kupit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
                >
                  Где купить
                  <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {hasProductFacts && (
        <section className="bg-brand-white py-14 sm:py-20">
          <Container>
            <span
              aria-hidden="true"
              className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
            />
            <h2 className="display-font text-3xl font-medium tracking-tight text-brand-bronze sm:text-4xl">
              Подробнее о продукте
            </h2>
            <div className="mt-8 divide-y divide-brand-bronze/20 border-y border-brand-bronze/20">
              {product.composition && (
                <div className="grid gap-3 py-6 sm:grid-cols-[220px_1fr] sm:gap-8 sm:py-8">
                  <h3 className="text-lg font-semibold text-brand-bronze">
                    Состав
                  </h3>
                  <p className="max-w-3xl leading-7 text-brand-graphite">
                    {product.composition}
                  </p>
                </div>
              )}
              {product.application && (
                <div className="grid gap-3 py-6 sm:grid-cols-[220px_1fr] sm:gap-8 sm:py-8">
                  <h3 className="text-lg font-semibold text-brand-bronze">
                    Применение
                  </h3>
                  <p className="max-w-3xl leading-7 text-brand-graphite">
                    {product.application}
                  </p>
                </div>
              )}
            </div>
          </Container>
        </section>
      )}

      <section className="bg-brand-cream py-14 sm:py-20">
        <Container>
          <span
            aria-hidden="true"
            className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
          />
          <h2 className="display-font text-3xl font-medium tracking-tight text-brand-bronze sm:text-4xl">
            Где приобрести
          </h2>
          <div className="mt-9 grid gap-8 lg:grid-cols-2 lg:gap-14">
            <div>
              <h3 className="text-lg font-semibold text-brand-bronze">
                Оптовое приобретение
              </h3>
              <p className="mt-3 max-w-lg leading-7 text-brand-graphite">
                Для вопросов об оптовом приобретении на сайте компании указаны
                телефоны. Наличие и условия заказа уточняйте напрямую.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
                {wholesalePhones.map(({ display, href }) => (
                  <li key={href}>
                    <a
                      href={href}
                      aria-label={`Позвонить в «Аписферу 2000»: ${display}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
                    >
                      <Phone aria-hidden="true" size={17} />
                      {display}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-brand-bronze/20 pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14">
              <h3 className="text-lg font-semibold text-brand-bronze">
                Розничные продавцы
              </h3>
              <p className="mt-3 max-w-lg leading-7 text-brand-graphite">
                Список розничных продавцов и интернет-магазинов доступен в разделе
                «Где купить». Наличие конкретного продукта уточняйте у продавца.
              </p>
              <Link
                to="/gde-kupit"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
              >
                Перейти в раздел «Где купить»
                <ArrowUpRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {relatedProducts.length > 0 && (
        <section className="bg-brand-white py-14 sm:py-20">
          <Container>
            <h2 className="display-font text-3xl font-medium tracking-tight text-brand-bronze sm:text-4xl">
              Связанные продукты
            </h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.slug}
                  product={related}
                  headingLevel={3}
                />
              ))}
            </ul>
          </Container>
        </section>
      )}

      {videoOpen && product.video && (
        <VideoInstructionDialog
          video={product.video}
          productName={product.name}
          onClose={() => setVideoOpen(false)}
          returnFocusTo={videoButtonRef}
        />
      )}
    </>
  );
}
