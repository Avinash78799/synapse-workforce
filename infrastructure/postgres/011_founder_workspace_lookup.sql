-- The auth role can access auth_private but has no USAGE on public.
-- Preserve the security-definer body and grants while moving its entry point.
ALTER FUNCTION public.founder_workspaces(uuid) SET SCHEMA auth_private;
