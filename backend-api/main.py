from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
import models  # noqa: F401  (registra as tabelas no Base)
from routers.items import router as items_router

# Create tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="TCC Food API")

# allow_credentials precisa ser False quando a origem é "*"
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(items_router)


@app.get("/")
def health_check() -> dict[str, str]:
    return {"status": "ok", "message": "API funcionando"}
