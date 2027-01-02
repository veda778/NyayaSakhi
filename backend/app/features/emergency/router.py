from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.features.auth.models import User
from app.features.emergency.models import SosAlert, TrustedContact
from app.features.emergency.schemas import (ContactOut, CreateContactRequest, Helpline,
                                            SosRequest, SosResponse)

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


HELPLINES = [
    {"id": n, "number": n, "name": name, "description": text, "available": hours, "kind": kind}
    for n, name, text, hours, kind in [
        ("112", "National Emergency", "Police, fire and ambulance.", "24x7", "emergency"),
        ("181", "Women Helpline", "Support for women facing violence. If it does not connect, call 112.", "24x7", "women"),
        ("1098", "Child Helpline", "Help for children in need of care and protection.", "24x7", "child"),
        ("14490", "NCW Women Helpline", "National Commission for Women: help and complaints on violence.", "24x7", "women"),
        ("100", "Police", "Police assistance. You can also call 112.", "24x7", "emergency"),
        ("108", "Ambulance", "Emergency ambulance in most states. Otherwise call 112.", "24x7", "emergency"),
        ("101", "Fire", "Fire and rescue.", "24x7", "emergency"),
        ("14416", "Tele-MANAS", "Free mental health support.", "24x7", "emergency"),
        ("139", "Railway Helpline", "Help during train travel.", "24x7", "emergency"),
        ("14567", "Elderline", "Help for senior citizens, including abuse.", "8am to 8pm", "emergency"),
        ("15100", "NALSA Legal Aid", "Free legal advice from the legal services authorities.", "Hours may vary", "legal"),
        ("1930", "Cyber Crime Helpline", "Report online financial fraud.", "24x7", "cyber"),
    ]
]


@router.get("/helplines", response_model=list[Helpline])
def list_helplines():
    return HELPLINES


@router.post("/sos", response_model=SosResponse, status_code=201)
def record_sos(body: SosRequest, user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    alert = SosAlert(user_id=user.id, **body.model_dump())
    db.add(alert)
    db.commit()
    # Nothing is sent from the server: the user's phone sends the message
    return {"alert_id": alert.id, "notified_contacts": 0}
