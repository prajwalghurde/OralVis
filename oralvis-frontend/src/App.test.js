import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./api/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

beforeEach(() => {
  window.history.pushState({}, "", "/");
  localStorage.clear();
});

test("renders the OralVis homepage and patient entry point", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: /every case deserves a clearer view/i })
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole("link", { name: /create a patient account/i })[0]
  ).toHaveAttribute("href", "/register");
});

test("opens the sign-in page from navigation", () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Sign in" })[0]);
  expect(screen.getByRole("heading", { name: /sign in to oralvis/i })).toBeInTheDocument();
});

test("shows a helpful page for unknown routes", () => {
  window.history.pushState({}, "", "/missing-page");
  render(<App />);
  expect(screen.getByRole("heading", { name: /this page isn't here/i })).toBeInTheDocument();
});
