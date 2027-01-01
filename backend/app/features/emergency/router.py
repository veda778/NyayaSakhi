from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.features.auth.models import User
from app.features.emergency.models import TrustedContact
from app.features.emergency.schemas import ContactOut, CreateContactRequest

router = APIRouter(prefix="/emergency", tags=["emergency"])


@router.get("/contacts", response_model=list[ContactOut])
def list_contacts(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = select(TrustedContact).where(TrustedContact.user_id == user.id)
    return db.scalars(query.order_by(TrustedContact.created_at)).all()


@router.post("/contacts", response_model=ContactOut, status_code=201)
def add_contact(body: CreateContactRequest, user: User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    contact = TrustedContact(user_id=user.id, **body.model_dump())
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/contacts/{contact_id}", status_code=204)
def remove_contact(contact_id: str, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    contact = db.get(TrustedContact, contact_id)
    if not contact or contact.user_id != user.id:
        raise HTTPException(404, "Contact not found.")
    db.delete(contact)
    db.commit()
