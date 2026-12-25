from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

# Import our models
import os
import sys
sys.path.insert(0, os.path.realpath(os.path.join(os.path.dirname(__file__), '..')))

from app.db.base import Base
from app.models.user import User
from app.models.project import Project
from app.models.idea import Idea
from app.models.evaluation import Evaluation
from app.models.evaluation_history import EvaluationHistory
from app.models.roadmap import Roadmap
from app.models.ai_task import AiTask
from app.models.ai_artifact import AIArtifact
from app.models.provider_credential import ProviderCredential
from app.core.config import settings

# Ensure all ORM models are registered on Base.metadata for Alembic autogenerate/check
_REGISTERED_MODELS = (
    User,
    Project,
    Idea,
    Evaluation,
    EvaluationHistory,
    Roadmap,
    AiTask,
    AIArtifact,
    ProviderCredential,
)

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Overwrite sqlalchemy.url with our settings URL (sync psycopg2 for migrations).
# We escape '%' as '%%' to prevent configparser interpolation errors with percent-encoded passwords.
raw_db_url = str(settings.sync_database_url or "").replace("%", "%%")
config.set_main_option("sqlalchemy.url", raw_db_url)

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def build_schema_include_name(target_schema: str | None):
    """
    Returns an Alembic include_name callback that restricts migration inspection
    strictly to target_schema when schema isolation is configured.
    """
    if not target_schema:
        return None

    def _include_name(name, type_, parent_names):
        if type_ == "schema":
            return name == target_schema
        return True

    return _include_name


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    from sqlalchemy import text

    target_schema = settings.resolved_db_schema
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        is_postgres = connection.dialect.name == "postgresql"
        configure_kwargs: dict = {
            "connection": connection,
            "target_metadata": target_metadata,
        }
        if is_postgres and target_schema:
            # Restrict search_path and alembic_version table strictly to target_schema
            connection.execute(text(f'SET search_path TO "{target_schema}"'))
            # End SQLAlchemy 2.0's implicit autobegin transaction so Alembic owns the
            # migration transaction (required by op.get_context().autocommit_block()).
            connection.commit()
            configure_kwargs["version_table_schema"] = target_schema
            configure_kwargs["include_schemas"] = True
            configure_kwargs["include_name"] = build_schema_include_name(target_schema)

        context.configure(**configure_kwargs)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
