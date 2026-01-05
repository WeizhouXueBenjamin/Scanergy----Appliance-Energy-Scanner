"""Drop model column from scannedimage

Revision ID: drop_model_from_scannedimage
Revises: add_av_id_to_scannedimage
Create Date: 2025-10-03 00:00:00.000001

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'drop_model_from_scannedimage'
down_revision = 'add_av_id_to_scannedimage'
branch_labels = None
depends_on = None


def upgrade():
    try:
        op.drop_column('scannedimage', 'model')
    except Exception:
        # Column may already be missing in some envs
        pass


def downgrade():
    op.add_column('scannedimage', sa.Column('model', sa.String(length=255), nullable=True))
