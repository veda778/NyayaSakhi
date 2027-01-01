from pydantic import BaseModel, ConfigDict, Field


class CreateContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=10, max_length=20)
    relationship: str = Field(min_length=1, max_length=50)


class ContactOut(CreateContactRequest):
    model_config = ConfigDict(from_attributes=True)

    id: str
