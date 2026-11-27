import assert from "node:assert/strict";
import test from "node:test";
import { onlineStores, retailDealers } from "../src/features/dealers/dealerData.ts";
import { parsePhoneNumbers } from "../src/features/dealers/dealerPhone.ts";

test("полный номер с +7", () => {
  assert.deepEqual(parsePhoneNumbers("+7 (927) 666 01 46"), [
    { display: "+7 (927) 666 01 46", href: "tel:+79276660146", label: null, isValid: true },
  ]);
});

test("полный номер с 8", () => {
  assert.equal(parsePhoneNumbers("8-913-629-47-28")[0].href, "tel:+79136294728");
});

test("городской номер с кодом в скобках", () => {
  assert.equal(parsePhoneNumbers("(3812) 25-25-09")[0].href, "tel:+73812252509");
});

test("явная пометка телефона и точки внутри номера", () => {
  assert.deepEqual(parsePhoneNumbers("тел.: 8.913.629.47.28"), [
    { display: "тел.: 8.913.629.47.28", href: "tel:+79136294728", label: "телефон", isValid: true },
  ]);
});

test("два номера через точку с запятой", () => {
  const phones = parsePhoneNumbers("(499) 168-85-86; (495) 510-86-04");
  assert.deepEqual(phones.map(({ href }) => href), ["tel:+74991688586", "tel:+74955108604"]);
});

test("два номера через запятую", () => {
  const phones = parsePhoneNumbers("(3812) 25-25-09, 8-913-629-47-28");
  assert.deepEqual(phones.map(({ href }) => href), ["tel:+73812252509", "tel:+79136294728"]);
});

test("два коротких местных номера остаются раздельным текстом", () => {
  const phones = parsePhoneNumbers("25-36-55; 25-62-68");
  assert.deepEqual(phones.map(({ display, href }) => ({ display, href })), [
    { display: "25-36-55", href: null },
    { display: "25-62-68", href: null },
  ]);
});

test("полный номер и сокращённый местный не объединяются", () => {
  const phones = parsePhoneNumbers("(86137) 4-26-74; 7-37-33");
  assert.deepEqual(phones.map(({ href }) => href), ["tel:+78613742674", null]);
});

test("пометки мобильного и факса сохраняются", () => {
  const phones = parsePhoneNumbers("Факс: 520-16-98, моб.: 8-917-275-55-48");
  assert.deepEqual(phones, [
    { display: "Факс: 520-16-98", href: null, label: "факс", isValid: false },
    { display: "моб.: 8-917-275-55-48", href: "tel:+79172755548", label: "мобильный", isValid: true },
  ]);
});

test("неоднозначные и ошибочные номера не получают ссылку", () => {
  for (const value of ["+7 (472) 71-44-44", "9-927-666-01-46", "доб. 123", "8 (927 666-01-46"]) {
    assert.deepEqual(parsePhoneNumbers(value).map(({ href, isValid }) => ({ href, isValid })), [
      { href: null, isValid: false },
    ]);
  }
});

test("пустая строка и null не создают номера", () => {
  assert.deepEqual(parsePhoneNumbers(""), []);
  assert.deepEqual(parsePhoneNumbers("  "), []);
  assert.deepEqual(parsePhoneNumbers(null), []);
});

test("примеры Омска, Тамбова и Ядрина", () => {
  const omsk = retailDealers.find(({ phoneText }) => phoneText?.startsWith("25-36-55"));
  const tambov = retailDealers.find(({ location }) => location === "Тамбов");
  const yadrin = retailDealers.find(({ location }) => location.startsWith("Ядрин"));
  assert.ok(omsk && tambov && yadrin);
  assert.deepEqual(parsePhoneNumbers(omsk.phoneText).map(({ href }) => href), [null, null]);
  assert.deepEqual(parsePhoneNumbers(tambov.phoneText).map(({ href }) => href), [null, "tel:+79622364444"]);
  assert.deepEqual(parsePhoneNumbers(yadrin.phoneText).map(({ href }) => href), [null]);
});

test("все записи интернет-магазинов и розницы используют один разбор без потерь", () => {
  let total = 0;
  let linked = 0;
  const review = [];

  for (const entry of [...onlineStores, ...retailDealers]) {
    const expected = entry.phoneText?.split(/[,;]/).map((part) => part.trim()).filter(Boolean) ?? [];
    const parsed = parsePhoneNumbers(entry.phoneText);
    assert.deepEqual(parsed.map(({ display }) => display), expected, entry.id);
    assert.ok(parsed.every(({ href, isValid }) => isValid === (href !== null)), entry.id);
    assert.ok(parsed.every(({ href }) => href === null || /^tel:\+7\d{10}$/.test(href)), entry.id);

    total += parsed.length;
    linked += parsed.filter(({ isValid }) => isValid).length;
    for (const phone of parsed.filter(({ isValid }) => !isValid)) {
      review.push({ id: entry.id, location: entry.location ?? null, name: entry.name, display: phone.display });
    }
  }

  console.log(JSON.stringify({ records: onlineStores.length + retailDealers.length, total, linked, needsReview: review }));
});
