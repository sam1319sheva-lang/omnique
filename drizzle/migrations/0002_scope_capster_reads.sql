DROP POLICY IF EXISTS "signed-in read" ON public.capsters;
DROP POLICY IF EXISTS "signed-in read" ON public.capster_schedules;
CREATE POLICY "admin or booked read" ON public.capsters FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role) OR EXISTS (SELECT 1 FROM public.bookings b WHERE b.capster_id = capsters.id AND b.user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.bookable_capsters(_outlet uuid)
RETURNS TABLE(id uuid, nama_capster text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.nama_capster FROM public.capsters c
  WHERE auth.uid() IS NOT NULL AND c.outlet_id = _outlet AND c.status = 'aktif' ORDER BY c.nama_capster
$$;
CREATE OR REPLACE FUNCTION public.capster_availability(_capster uuid, _date date)
RETURNS TABLE(jam_mulai time, jam_selesai time) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.jam_mulai, s.jam_selesai FROM public.capster_schedules s
  JOIN public.capsters c ON c.id = s.capster_id AND c.status = 'aktif'
  WHERE auth.uid() IS NOT NULL AND s.capster_id = _capster AND s.tanggal = _date AND s.tersedia
$$;
REVOKE EXECUTE ON FUNCTION public.bookable_capsters(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.capster_availability(uuid, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.bookable_capsters(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.capster_availability(uuid, date) TO authenticated;