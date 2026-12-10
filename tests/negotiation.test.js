import { test } from "node:test";
import assert from "node:assert/strict";
import { negotiate, parseAccept } from "../agent/negotiate.js";

test("parseAccept lee tipos y valores q", () => {
  assert.deepEqual(parseAccept("text/html;q=0.8, text/markdown"), [
    { type: "text/html", q: 0.8 },
    { type: "text/markdown", q: 1 }
  ]);
  assert.deepEqual(parseAccept("TEXT/HTML ; Q=0.5"), [{ type: "text/html", q: 0.5 }]);
});

test("sin Accept, o vacío, se sirve HTML", () => {
  assert.equal(negotiate(undefined), "html");
  assert.equal(negotiate(""), "html");
});

test("Accept: text/markdown sirve Markdown", () => {
  assert.equal(negotiate("text/markdown"), "markdown");
  assert.equal(negotiate("text/x-markdown"), "markdown");
});

test("Accept: text/html sirve HTML", () => {
  assert.equal(negotiate("text/html"), "html");
  assert.equal(negotiate("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), "html");
});

test("se respetan los valores q", () => {
  assert.equal(negotiate("text/markdown;q=0.5, text/html"), "html");
  assert.equal(negotiate("text/html;q=0.5, text/markdown"), "markdown");
  assert.equal(negotiate("text/markdown;q=0, text/html"), "html");
});

test("empate a q=1 con HTML: gana Markdown, esté donde esté en la lista", () => {
  assert.equal(negotiate("text/markdown, text/html"), "markdown");
  assert.equal(negotiate("text/html, text/markdown"), "markdown");
  assert.equal(negotiate("text/markdown, text/html, */*"), "markdown");
});

test("los comodines solos no activan Markdown", () => {
  assert.equal(negotiate("*/*"), "html");
  assert.equal(negotiate("text/*"), "html");
});

test("un tipo concreto pesa más que su comodín", () => {
  // text/html;q=0 excluye HTML aunque text/* lo cubriría; Markdown sigue aceptado por text/*
  assert.equal(negotiate("text/*, text/html;q=0"), "markdown");
  // text/markdown;q=0 excluye Markdown aunque */* lo cubriría
  assert.equal(negotiate("*/*, text/markdown;q=0"), "html");
  assert.equal(negotiate("text/markdown, text/*;q=0.1"), "markdown");
});

test("tipos no soportados: 406", () => {
  assert.equal(negotiate("application/json"), "not-acceptable");
  assert.equal(negotiate("image/png"), "not-acceptable");
  assert.equal(negotiate("text/html;q=0, text/markdown;q=0"), "not-acceptable");
});
