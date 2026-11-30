import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "../components/Button";
import { Container } from "../components/Container";

export function NotFoundPage() {
  return (
    <section className="not-found-page flex flex-1 items-center bg-brand-cream py-12 sm:py-16">
      <Container>
        <h1 className="text-3xl font-medium tracking-tight text-brand-bronze sm:text-4xl">
          Страница не найдена
        </h1>
        <p className="mt-4 max-w-lg leading-7 text-brand-graphite">
          Проверьте адрес или вернитесь на главную страницу.
        </p>
        <ButtonLink className="mt-6" to="/" variant="bronze">
          <ArrowLeft aria-hidden="true" size={18} />
          На главную
        </ButtonLink>
      </Container>
    </section>
  );
}
