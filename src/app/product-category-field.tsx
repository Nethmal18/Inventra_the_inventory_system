"use client";

import { useState } from "react";
import { OTHER_CATEGORY_VALUE } from "@/lib/categories";

type ProductCategoryFieldProps = {
  categories: Array<{
    id?: string;
    name: string;
  }>;
  inputClassName: string;
};

export function ProductCategoryField({
  categories,
  inputClassName,
}: ProductCategoryFieldProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const showCustomCategory = selectedCategoryId === OTHER_CATEGORY_VALUE;

  return (
    <div className="space-y-4">
      <label
        className="flex flex-col gap-2 text-sm text-muted"
        htmlFor="categoryId"
      >
        <span className="font-medium text-foreground">Category</span>
        <select
          id="categoryId"
          name="categoryId"
          value={selectedCategoryId}
          onChange={(event) => setSelectedCategoryId(event.target.value)}
          className={inputClassName}
        >
          <option value="" disabled>
            Select a category
          </option>
          {categories.map((category) => (
            <option key={category.id ?? category.name} value={category.id ?? ""}>
              {category.name}
            </option>
          ))}
          <option value={OTHER_CATEGORY_VALUE}>Other / Add new category</option>
        </select>
      </label>

      {showCustomCategory ? (
        <label
          className="flex flex-col gap-2 text-sm text-muted"
          htmlFor="customCategoryName"
        >
          <span className="font-medium text-foreground">New category name</span>
          <input
            id="customCategoryName"
            name="customCategoryName"
            type="text"
            required
            className={inputClassName}
            placeholder="Enter a new category"
          />
        </label>
      ) : null}
    </div>
  );
}
