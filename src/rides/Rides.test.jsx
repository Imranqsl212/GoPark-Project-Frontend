import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RideForm from "./RideForm";
import RideList from "./RideList";

const entry = {
  id: 1, owner: "Мария", from_location: "Север", to_location: "Юг",
  start_time: "2090-04-17T12:00:00Z", expected_time_hours: 2, max_applicants: 2,
  additional_comment: "Первый подъезд",
};

test("after a failed write, retry preserves inputs and displays the server's list", async () => {
  const source = {
    create: jest.fn().mockRejectedValueOnce(new Error("Нет связи")).mockResolvedValueOnce(entry),
    list: jest.fn().mockResolvedValue([entry]),
  };
  render(
    <MemoryRouter initialEntries={["/search"]}>
      <Routes>
        <Route path="/search" element={<RideForm source={source} />} />
        <Route path="/poputka" element={<RideList source={source} />} />
      </Routes>
    </MemoryRouter>
  );
  const fill = (name, value) => fireEvent.change(screen.getByLabelText(name), { target: { value } });
  fill("Откуда", "Север");
  fill("Куда", "Юг");
  fill(/Отправление/, "2090-04-17T12:00");
  fill("Комментарий", "Первый подъезд");
  const button = screen.getByRole("button", { name: "Создать поездку" });
  fireEvent.click(button);
  expect(await screen.findByRole("alert")).toHaveTextContent("Нет связи");
  expect(screen.getByLabelText("Комментарий")).toHaveValue("Первый подъезд");
  fireEvent.click(button);
  expect(await screen.findByText("Север → Юг")).toBeInTheDocument();
  expect(source.list).toHaveBeenCalledTimes(1);
  expect(source.create.mock.calls[1][0].additional_comment).toBe("Первый подъезд");
});

test("a failed request can be retried, then shows a distinct empty state", async () => {
  const list = jest.fn().mockRejectedValueOnce(new Error("Сбой")).mockResolvedValueOnce([]);
  render(<MemoryRouter><RideList source={{ list }} /></MemoryRouter>);
  expect(screen.getByRole("status")).toHaveTextContent("Загружаем");
  expect(await screen.findByRole("alert")).toHaveTextContent("Сбой");
  fireEvent.click(screen.getByRole("button", { name: "Повторить" }));
  expect(await screen.findByText("Здесь пока нет поездок.")).toBeInTheDocument();
});
