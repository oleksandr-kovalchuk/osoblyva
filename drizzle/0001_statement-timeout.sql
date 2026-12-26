-- Set on the role, since Neon's pooler refuses it as a connection option
ALTER ROLE CURRENT_USER SET statement_timeout = '30s';
