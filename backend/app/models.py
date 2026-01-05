import datetime
import uuid

from pydantic import EmailStr
from sqlmodel import Field, Relationship, SQLModel


# Shared properties
class UserBase(SQLModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=40)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=40)
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore
    password: str | None = Field(default=None, min_length=8, max_length=40)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=40)
    new_password: str = Field(min_length=8, max_length=40)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    # Removed legacy Item relationship


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=40)

# New Appliance domain models
class Voltage(SQLModel, table=True):
    voltageId: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    volts: int = Field(nullable=False)
    isAC: bool = Field(nullable=False)

    # Relationships
    appliance_voltages: list["ApplianceVoltage"] = Relationship(back_populates="voltage")


class Appliance(SQLModel, table=True):
    applianceId: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    model: str | None = Field(default=None, max_length=255, nullable=True)
    dailyHours: float | None = Field(default=None)

    # Relationships
    appliance_voltages: list["ApplianceVoltage"] = Relationship(back_populates="appliance")


class ApplianceVoltage(SQLModel, table=True):
    avId: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    watts: float
    amps: float
    wattHoursPerDay: float
    surgeFactor: float | None = Field(default=None, nullable=True)
    powerFactor: float | None = Field(default=None, nullable=True)

    applianceId: uuid.UUID = Field(foreign_key="appliance.applianceId", nullable=False)
    voltageId: uuid.UUID = Field(foreign_key="voltage.voltageId", nullable=False)

    # Relationships
    appliance: Appliance | None = Relationship(back_populates="appliance_voltages")
    voltage: Voltage | None = Relationship(back_populates="appliance_voltages")


class ScannedImage(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    image_url: str = Field(nullable=False, max_length=255)
    # Link to canonical appliance parameters captured at save time
    av_id: uuid.UUID | None = Field(default=None, foreign_key="appliancevoltage.avId", nullable=True)
    sku: str | None = Field(default=None, max_length=255)
    brand: str | None = Field(default=None, max_length=255)
    notes: str | None = Field(default=None, max_length=1024)
    # New: store image content in DB (no filesystem)
    image_data: bytes | None = Field(default=None, nullable=True)
    image_mime: str | None = Field(default=None, max_length=128, nullable=True)
    created_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)