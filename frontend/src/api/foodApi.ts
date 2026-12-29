import { api } from "./client";
import type { Food } from "../types";

export async function getFoods() {
  const { data } = await api.get<{
    success: boolean;
    count: number;
    foods: Food[];
  }>("/foods");
  return data.foods;
};

export interface FoodInput {
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
};

export async function createFood(input: FoodInput) {
  const { data } = await api.post<{ success: boolean; food: Food }>(
    "/foods",
    input
  );
  return data.food;
};

export async function updateFood(id: string, input: FoodInput) {
  const { data } = await api.put<{ success: boolean; food: Food }>(
    `/foods/${id}`,
    input
  );
  return data.food;
};

export async function toggleFoodAvailability(id: string) {
  const { data } = await api.patch<{ success: boolean; food: Food }>(
    `/foods/${id}/availability`
  );
  return data.food;
};

export async function deleteFood(id: string) {
  await api.delete(`/foods/${id}`);
};