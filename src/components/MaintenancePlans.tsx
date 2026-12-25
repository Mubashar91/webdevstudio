import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { contactAbout } from "@/lib/enquiry";
import { MAINTENANCE_FEATURES, MAINTENANCE_PLANS } from "@/lib/site.config.mjs";

/** On a phone the first plan starts on the page's left edge, under the row labels. */
const column = (i: number) => (i === 0 ? "pl-0 pr-2 lg:px-6" : "px-2 lg:px-6");

/**
 * The maintenance plans side by side.
 *
 * Four columns don't fit a phone, so below lg each row is its label with the
 * three values under it. It is still one table: only `display` changes. Safari
 * stops treating it as a table when that happens, so the roles repeat what the
 * elements already mean.
 */
export const MaintenancePlans = ({ labelledBy }: { labelledBy: string }) => (
  <table
    role="table"
    aria-labelledby={labelledBy}
    className="mt-14 block w-full text-left lg:table lg:table-fixed"
  >
    <thead role="rowgroup" className="block lg:table-header-group">
      <tr role="row" className="grid grid-cols-3 border-b-2 border-foreground/80 lg:table-row">
        <td role="cell" className="hidden lg:table-cell lg:w-[28%]" />
        {MAINTENANCE_PLANS.map((plan, i) => (
          <th
            key={plan.id}
            role="columnheader"
            scope="col"
            className={`relative pb-4 pt-3 align-top font-normal lg:pb-6 lg:pt-5 ${column(i)} ${plan.featured ? "bg-primary/[0.07]" : ""}`}
          >
            {plan.featured && (
              <span className="absolute inset-x-0 bottom-full rounded-t-lg bg-primary px-2 py-1 text-xs font-bold text-primary-foreground lg:px-6 lg:py-1.5">
                Most chosen
              </span>
            )}
            <span className="block font-bold lg:text-lg">{plan.name}</span>
            <span className="mt-1 block text-3xl font-extrabold tracking-tight lg:mt-2 lg:text-5xl">
              ${plan.price}
              <span className="block text-sm font-medium tracking-normal text-muted-foreground sm:ml-1 sm:inline">
                /month
              </span>
            </span>
            <span className="mt-2 block text-[0.8125rem] leading-snug text-muted-foreground sm:text-sm sm:leading-snug lg:mt-3">
              {plan.tagline}
            </span>
          </th>
        ))}
      </tr>
    </thead>

    <tbody role="rowgroup" className="block lg:table-row-group">
      {MAINTENANCE_FEATURES.map(({ name, plans }) => (
        <tr
          key={name}
          role="row"
          className="grid grid-cols-3 border-b border-border py-3 lg:table-row"
        >
          <th
            role="rowheader"
            scope="row"
            className="col-span-3 p-0 pb-1.5 text-sm font-semibold lg:py-4 lg:pr-6 lg:text-base"
          >
            {name}
          </th>
          {plans.map((value, i) => (
            <td
              key={MAINTENANCE_PLANS[i].id}
              role="cell"
              className={`py-0 text-sm lg:py-4 lg:text-base ${column(i)} ${MAINTENANCE_PLANS[i].featured ? "lg:bg-primary/[0.07]" : ""} ${typeof value === "string" ? "" : "text-muted-foreground"}`}
            >
              {value === true ? (
                <>
                  <Check aria-hidden="true" className="size-5 text-primary" />
                  <span className="sr-only">Included</span>
                </>
              ) : (
                value || "Not included"
              )}
            </td>
          ))}
        </tr>
      ))}

      <tr role="row" className="grid grid-cols-3 pt-5 lg:table-row">
        <td role="cell" className="hidden lg:table-cell" />
        {MAINTENANCE_PLANS.map((plan, i) => (
          <td
            key={plan.id}
            role="cell"
            className={`py-0 lg:py-6 ${column(i)} ${plan.featured ? "lg:bg-primary/[0.07]" : ""}`}
          >
            <Button
              asChild
              variant={plan.featured ? "default" : "outline"}
              className={`h-auto min-h-12 w-full whitespace-normal px-1 text-center font-bold leading-tight lg:w-auto lg:px-5 ${
                plan.featured
                  ? "border border-transparent"
                  : "border-foreground/25 bg-transparent hover:border-foreground/50"
              }`}
            >
              <Link to="/contact" state={contactAbout("maintenance")}>
                Start with {plan.name}
              </Link>
            </Button>
          </td>
        ))}
      </tr>
    </tbody>
  </table>
);
