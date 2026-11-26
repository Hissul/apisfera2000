import { Container } from "../../components/Container";
import {
  contactEmail,
  orderInformation,
} from "./contactContent";
import { ContactMethods } from "./ContactMethods";
import "./contacts.css";

export function ContactsContent() {
  return (
    <>
      <section className="contacts-page__intro bg-brand-cream py-14 sm:py-20" aria-labelledby="contacts-title">
        <Container className="max-w-7xl">
          <div className="max-w-3xl">
            <span
              aria-hidden="true"
              className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
            />
            <h1
              id="contacts-title"
              className="text-3xl font-semibold tracking-tight text-brand-bronze sm:text-4xl"
            >
              Контакты
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-graphite sm:text-lg">
              Свяжитесь с компанией по вопросам продукции и оптового заказа.
            </p>
          </div>
          <ContactMethods />
        </Container>
      </section>

      <section className="contacts-page__order" aria-labelledby="contacts-order-title">
        <Container className="max-w-7xl">
          <div className="contacts-page__order-content">
            <h2 id="contacts-order-title">
              Как оформить оптовый заказ
            </h2>
            <p>
              {orderInformation.directPurchase}
            </p>
            <p>
              {orderInformation.nextStep}
            </p>
            <a
              href={contactEmail.href}
              aria-label={`Написать на ${contactEmail.display}`}
              className="contacts-page__order-link"
            >
              Написать по электронной почте
            </a>
          </div>
        </Container>
      </section>
    </>
  );
}
