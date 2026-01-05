"""Add av_id to scannedimage, drop legacy columns, and remove appliancelabel

Revision ID: add_av_id_to_scannedimage
Revises: 4fd7fbfe1902
Create Date: 2025-10-03 00:00:00.000000

Changes:
- Add scannedimage.av_id (nullable, FK -> appliancevoltage.avId) + index
- Drop obsolete scannedimage columns: voltage, current, wattage, surge, voltage_type,
  hours_per_day, watt_hours_per_day
- Drop legacy table appliancelabel
"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_av_id_to_scannedimage'
down_revision = '4fd7fbfe1902'
branch_labels = None
depends_on = None


def upgrade():
    # Add column av_id to scannedimage
    op.add_column('scannedimage', sa.Column('av_id', sa.Uuid(), nullable=True))
    # Add foreign key constraint to appliancevoltage.avId
    op.create_foreign_key(
        constraint_name='fk_scannedimage_av_id_appliancevoltage',
        source_table='scannedimage',
        referent_table='appliancevoltage',
        local_cols=['av_id'],
        remote_cols=['avId'],
        ondelete=None,
    )
    # Optional: index for faster lookups
    op.create_index('ix_scannedimage_av_id', 'scannedimage', ['av_id'], unique=False)

    # Drop obsolete columns from scannedimage (moved to ApplianceVoltage link)
    legacy_cols = [
        'voltage',
        'current',
        'wattage',
        'surge',
        'voltage_type',
        'hours_per_day',
        'watt_hours_per_day',
    ]
    for col in legacy_cols:
        try:
            op.drop_column('scannedimage', col)
        except Exception:
            # If column already removed in some envs, ignore to keep migration idempotent-ish
            pass

    # Drop legacy appliancelabel table
    try:
        op.drop_table('appliancelabel')
    except Exception:
        # If table doesn't exist (e.g., fresh env), ignore
        pass


def downgrade():
    # Recreate legacy appliancelabel table
    op.create_table(
        'appliancelabel',
        sa.Column('labelId', sa.Uuid(), nullable=False),
        sa.Column('watts', sa.Float(), nullable=False),
        sa.Column('voltages', sa.Float(), nullable=False),
        sa.Column('wattHoursPerDay', sa.Float(), nullable=False),
        sa.Column('dailyConsumption', sa.Float(), nullable=False),
        sa.Column('applianceId', sa.Uuid(), nullable=True),
        sa.Column('voltageId', sa.Uuid(), nullable=True),
        sa.ForeignKeyConstraint(['applianceId'], ['appliance.applianceId']),
        sa.ForeignKeyConstraint(['voltageId'], ['voltage.voltageId']),
        sa.PrimaryKeyConstraint('labelId'),
    )

    # Add back dropped columns on scannedimage
    op.add_column('scannedimage', sa.Column('watt_hours_per_day', sa.Float(), nullable=True))
    op.add_column('scannedimage', sa.Column('hours_per_day', sa.Float(), nullable=True))
    op.add_column('scannedimage', sa.Column('voltage_type', sa.String(length=10), nullable=True))
    op.add_column('scannedimage', sa.Column('surge', sa.Float(), nullable=True))
    op.add_column('scannedimage', sa.Column('wattage', sa.Float(), nullable=True))
    op.add_column('scannedimage', sa.Column('current', sa.Float(), nullable=True))
    op.add_column('scannedimage', sa.Column('voltage', sa.Float(), nullable=True))

    # Remove av_id additions
    op.drop_index('ix_scannedimage_av_id', table_name='scannedimage')
    op.drop_constraint('fk_scannedimage_av_id_appliancevoltage', 'scannedimage', type_='foreignkey')
    op.drop_column('scannedimage', 'av_id')
