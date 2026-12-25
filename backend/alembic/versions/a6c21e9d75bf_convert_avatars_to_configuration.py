"""Convert avatars to configuration."""

from alembic import op

import sqlalchemy as sa

from sqlalchemy.dialects import postgresql


revision = "a6c21e9d75bf"

down_revision = "77bdc2eacf84"

branch_labels = None

depends_on = None


def ensure_avatar_table_is_empty():

    connection = op.get_bind()

    connection.execute(
        sa.text(
            "LOCK TABLE user_avatars IN ACCESS EXCLUSIVE MODE"
        )
    )

    has_avatars = connection.execute(
        sa.text(
            "SELECT EXISTS (SELECT 1 FROM user_avatars)"
        )
    ).scalar()

    if has_avatars:

        raise RuntimeError(
            "Avatar table contains data. "
            "Migration stopped to prevent data loss."
        )


def upgrade():

    ensure_avatar_table_is_empty()

    op.drop_constraint(
        "ck_avatar_image_size",
        "user_avatars",
        type_="check"
    )

    op.drop_constraint(
        "ck_avatar_media_type",
        "user_avatars",
        type_="check"
    )

    op.add_column(
        "user_avatars",
        sa.Column(
            "configuration",
            postgresql.JSONB(),
            nullable=False
        )
    )

    op.create_check_constraint(
        "ck_avatar_configuration_object",
        "user_avatars",
        "jsonb_typeof(configuration) = 'object'"
    )

    op.drop_column(
        "user_avatars",
        "image_data"
    )

    op.drop_column(
        "user_avatars",
        "media_type"
    )


def downgrade():

    ensure_avatar_table_is_empty()

    op.drop_constraint(
        "ck_avatar_configuration_object",
        "user_avatars",
        type_="check"
    )

    op.add_column(
        "user_avatars",
        sa.Column(
            "image_data",
            sa.LargeBinary(),
            nullable=False
        )
    )

    op.add_column(
        "user_avatars",
        sa.Column(
            "media_type",
            sa.String(length=32),
            nullable=False
        )
    )

    op.create_check_constraint(
        "ck_avatar_image_size",
        "user_avatars",
        "octet_length(image_data) BETWEEN 1 AND 262144"
    )

    op.create_check_constraint(
        "ck_avatar_media_type",
        "user_avatars",
        "media_type = 'image/webp'"
    )

    op.drop_column(
        "user_avatars",
        "configuration"
    )