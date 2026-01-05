"""Add image_data and image_mime to scannedimage

Revision ID: add_image_blob_to_scannedimage
Revises: drop_model_from_scannedimage
Create Date: 2025-10-03 00:00:00.000002

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_image_blob_to_scannedimage'
down_revision = 'drop_model_from_scannedimage'
branch_labels = None
depends_on = None


def upgrade():
    try:
        op.add_column('scannedimage', sa.Column('image_data', sa.LargeBinary(), nullable=True))
        op.add_column('scannedimage', sa.Column('image_mime', sa.String(length=128), nullable=True))
    except Exception:
        pass


def downgrade():
    try:
        op.drop_column('scannedimage', 'image_mime')
    except Exception:
        pass
    try:
        op.drop_column('scannedimage', 'image_data')
    except Exception:
        pass
