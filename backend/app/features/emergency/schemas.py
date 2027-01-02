from pydantic import BaseModel, ConfigDict, Field


class CreateContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=10, max_length=20)
    relationship: str = Field(min_length=1, max_length=50)


class ContactOut(CreateContactRequest):
    model_config = ConfigDict(from_attributes=True)

    id: str


class SosRequest(BaseModel):
    latitude: float | None = Field(None, ge=-90, le=90)
    longitude: float | None = Field(None, ge=-180, le=180)
    accuracy_m: float | None = None
    message: str | None = Field(None, max_length=500)


class SosResponse(BaseModel):
    alert_id: str
    notified_contacts: int


class Helpline(BaseModel):
    id: str
    name: str
    number: str
    description: str
    available: str
    kind: str
