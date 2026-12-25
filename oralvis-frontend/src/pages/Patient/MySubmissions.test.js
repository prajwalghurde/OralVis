import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import API from "../../api/axios";
import MySubmissions from "./MySubmissions";

jest.mock("../../api/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test("shows an empty state and a path to upload when there are no cases", async () => {
  API.get.mockResolvedValue({ data: [] });
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MySubmissions />
    </MemoryRouter>
  );

  expect(await screen.findByText("Your first case starts here.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /start a submission/i })).toHaveAttribute(
    "href",
    "/upload"
  );
});

test("renders patient images and the generated report link", async () => {
  API.get.mockResolvedValue({
    data: [
      {
        _id: "case-1",
        name: "Asha Patel",
        status: "reported",
        createdAt: "2026-12-25T10:00:00.000Z",
        upperImageUrl: "https://example.test/upper.png",
        frontImageUrl: "https://example.test/front.png",
        lowerImageUrl: "https://example.test/lower.png",
        pdfUrl: "https://example.test/report.pdf",
      },
    ],
  });
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MySubmissions />
    </MemoryRouter>
  );

  expect(await screen.findByText("Asha Patel")).toBeInTheDocument();
  expect(screen.getByAltText("Upper teeth")).toHaveAttribute(
    "src",
    "https://example.test/upper.png"
  );
  expect(screen.getByRole("link", { name: "Open report" })).toHaveAttribute(
    "href",
    "https://example.test/report.pdf"
  );
});
