-- Câmpuri noi pentru calculatorul de acoperiș / foișor de pe site.
-- Toate sunt opționale, ca formularul simplu de ofertă să meargă în continuare.

alter table public.quote_requests
  add column material text check (
    material in ('tigla-metalica', 'tabla-cutata', 'tabla-faltuita', 'sindrila-bituminoasa', 'nu-stiu')
  ),
  add column length_m numeric(6, 2) check (length_m between 1 and 200),
  add column width_m numeric(6, 2) check (width_m between 1 and 200),
  add column area_m2 numeric(8, 1) check (area_m2 > 0 and area_m2 <= 50000),
  add column budget text check (char_length(budget) between 1 and 60);

comment on column public.quote_requests.material is 'Materialul de acoperiș ales în calculator.';
comment on column public.quote_requests.length_m is 'Lungimea casei sau a foișorului, în metri.';
comment on column public.quote_requests.width_m is 'Lățimea casei sau a foișorului, în metri.';
comment on column public.quote_requests.area_m2 is 'Suprafața estimată a acoperișului, calculată pe site.';
comment on column public.quote_requests.budget is 'Bugetul ales sau scris de client.';

-- Vizitatorii pot completa și câmpurile noi, dar tot nu pot citi nimic.
grant insert (material, length_m, width_m, area_m2, budget) on public.quote_requests to anon, authenticated;
