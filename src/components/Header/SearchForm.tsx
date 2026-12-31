import React from "react";
import { useNavigate } from "react-router-dom";

import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { trackEvent } from "../../analytics";
import { searchHref } from "../../util";

type SearchFormProps = {
  autoFocus?: boolean;
  className?: string;
  id: string;
  onSearch?: () => void;
  setVentSearchString: (value: string) => void;
  ventSearchString: string;
};

function SearchForm({
  autoFocus,
  className,
  id,
  onSearch,
  setVentSearchString,
  ventSearchString,
}: SearchFormProps) {
  const navigate = useNavigate();

  return (
    <form
      className={
        className ||
        "flex flex-1 items-center min-w-0 bg-surface-muted py-1 px-2 rounded gap-2"
      }
      onSubmit={(event) => {
        event.preventDefault();
        if (ventSearchString) {
          trackEvent("search");
          navigate(searchHref(ventSearchString));
        }
        onSearch?.();
      }}
    >
      <label className="sr-only" htmlFor={id}>
        Search
      </label>
      <button
        aria-label="Search"
        className="text-muted bg-transparent border-0 p-0"
        type="submit"
      >
        <FontAwesomeIcon icon={faMagnifyingGlass} />
      </button>
      <input
        autoFocus={autoFocus}
        className="w-full min-w-0 bg-surface-muted rounded !border-0"
        id={id}
        onChange={(event) => setVentSearchString(event.target.value)}
        placeholder="Search"
        type="search"
        value={ventSearchString}
      />
    </form>
  );
}

export default SearchForm;
