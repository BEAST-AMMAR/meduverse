import os
import json
import uuid
import sys
from datetime import datetime
import firebase_admin
from firebase_admin import credentials, firestore, auth

# Path to your service account key file
cred_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "serviceAccountKey.json")
mock_db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "mock_db.json")

app_env = os.environ.get("APP_ENV", "development")
is_mock_mode = not os.path.exists(cred_path)

if is_mock_mode and app_env == "production":
    print("CRITICAL ERROR: serviceAccountKey.json is missing but APP_ENV is set to production. Refusing to start in mock mode.")
    sys.exit(1)

db = None

class MockDocument:
    def __init__(self, collection_name, doc_id, mock_client):
        self.collection_name = collection_name
        self.id = doc_id
        self.mock_client = mock_client

    def get(self):
        data = self.mock_client._get_data(self.collection_name, self.id)
        return MockDocumentSnapshot(self.id, data, self)

    def set(self, data):
        self.mock_client._set_data(self.collection_name, self.id, data)

    def update(self, data):
        self.mock_client._update_data(self.collection_name, self.id, data)

class MockDocumentSnapshot:
    def __init__(self, doc_id, data, reference):
        self.id = doc_id
        self._data = data
        self.reference = reference

    @property
    def exists(self):
        return self._data is not None

    def to_dict(self):
        return self._data if self._data else {}

class MockQuery:
    def __init__(self, collection_name, mock_client, filters=None, order_bys=None):
        self.collection_name = collection_name
        self.mock_client = mock_client
        self.filters = filters or []
        self.order_bys = order_bys or []
        self._limit = None

    def where(self, field, op, value):
        new_filters = self.filters + [(field, op, value)]
        return MockQuery(self.collection_name, self.mock_client, new_filters, self.order_bys)

    def order_by(self, field, direction="ASCENDING"):
        new_orders = self.order_bys + [(field, str(direction).upper())]
        return MockQuery(self.collection_name, self.mock_client, self.filters, new_orders)

    def limit(self, count):
        self._limit = count
        return self

    def stream(self):
        docs = self.mock_client._get_collection(self.collection_name)
        results = []
        for doc_id, data in docs.items():
            match = True
            for field, op, value in self.filters:
                actual_val = data.get(field)
                if op == "==":
                    if actual_val != value:
                        match = False
                        break
            if match:
                results.append(MockDocumentSnapshot(doc_id, data, MockDocument(self.collection_name, doc_id, self.mock_client)))

        for field, direction in reversed(self.order_bys):
            reverse = "DESC" in direction
            results.sort(
                key=lambda snap: (snap.to_dict().get(field) is not None, snap.to_dict().get(field, "")),
                reverse=reverse,
            )

        if self._limit is not None:
            results = results[:self._limit]
        return results

class MockCollection:
    def __init__(self, name, mock_client):
        self.name = name
        self.mock_client = mock_client

    def document(self, doc_id):
        return MockDocument(self.name, str(doc_id), self.mock_client)

    def doc(self, doc_id):
        return self.document(doc_id)

    def add(self, data):
        doc_id = str(uuid.uuid4())
        self.mock_client._set_data(self.name, doc_id, data)
        return datetime.utcnow(), MockDocument(self.name, doc_id, self.mock_client)

    def where(self, field, op, value):
        return MockQuery(self.name, self.mock_client).where(field, op, value)

    def order_by(self, field, direction="ASCENDING"):
        return MockQuery(self.name, self.mock_client).order_by(field, direction)

    def limit(self, count):
        return MockQuery(self.name, self.mock_client).limit(count)

    def stream(self):
        return MockQuery(self.name, self.mock_client).stream()

class MockWriteBatch:
    def __init__(self):
        self._ops = []

    def update(self, doc_ref, data):
        self._ops.append(("update", doc_ref, data))

    def set(self, doc_ref, data):
        self._ops.append(("set", doc_ref, data))

    def commit(self):
        for op, doc_ref, data in self._ops:
            if op == "update":
                doc_ref.update(data)
            elif op == "set":
                doc_ref.set(data)
        self._ops.clear()

class MockFirestoreClient:
    def __init__(self, file_path):
        self.file_path = file_path
        self._load()

    def _load(self):
        if os.path.exists(self.file_path):
            with open(self.file_path, "r", encoding="utf-8") as f:
                self.db = json.load(f)
        else:
            self.db = {}

    def _save(self):
        with open(self.file_path, "w", encoding="utf-8") as f:
            json.dump(self.db, f, indent=2)

    def collection(self, name):
        return MockCollection(name, self)

    def batch(self):
        return MockWriteBatch()

    def _get_collection(self, collection_name):
        return self.db.get(collection_name, {})

    def _get_data(self, collection_name, doc_id):
        col = self._get_collection(collection_name)
        return col.get(doc_id)

    def _set_data(self, collection_name, doc_id, data):
        if collection_name not in self.db:
            self.db[collection_name] = {}
        
        processed_data = self._process_values(data)
        self.db[collection_name][doc_id] = processed_data
        self._save()

    def _update_data(self, collection_name, doc_id, data):
        if collection_name not in self.db:
            self.db[collection_name] = {}
        if doc_id not in self.db[collection_name]:
            self.db[collection_name][doc_id] = {}
        
        current_data = self.db[collection_name][doc_id]
        
        for key, val in data.items():
            processed_val = self._process_value(val, current_data, key)
            
            if "." in key:
                parts = key.split(".")
                curr = current_data
                for part in parts[:-1]:
                    if part not in curr or not isinstance(curr[part], dict):
                        curr[part] = {}
                    curr = curr[part]
                curr[parts[-1]] = processed_val
            else:
                current_data[key] = processed_val
                
        self._save()

    def _process_values(self, data):
        res = {}
        for k, v in data.items():
            res[k] = self._process_value(v, res, k)
        return res

    def _process_value(self, val, current_dict, key):
        if hasattr(val, "value") and type(val).__name__ == "Increment":
            current_val = current_dict.get(key, 0)
            if not isinstance(current_val, (int, float)):
                current_val = 0
            return current_val + val.value
        if type(val).__name__ == "Sentinel":
            return datetime.utcnow().isoformat()
        if isinstance(val, dict):
            return {k: self._process_value(v, current_dict.get(key, {}) if isinstance(current_dict.get(key), dict) else {}, k) for k, v in val.items()}
        return val

def init_firebase():
    global db
    if is_mock_mode:
        print("MeduVerse Backend: serviceAccountKey.json not found. Running in MOCK OFFLINE MODE.")
        db = MockFirestoreClient(mock_db_path)
    else:
        if not firebase_admin._apps:
            try:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
                print("Firebase initialized successfully.")
            except Exception as e:
                print(f"Error initializing Firebase: {e}")
        db = firestore.client()

init_firebase()

def verify_token(id_token: str):
    if is_mock_mode or id_token.startswith("mock-jwt-token"):
        if app_env == "production":
            raise Exception("Mock tokens are disabled in production environment.")
        email = "student@meduverse.edu"
        uid = "mock-user-uid"
        if ":" in id_token:
            parts = id_token.split(":")
            if len(parts) > 1:
                email = parts[1]
                uid = f"mock-user-{email.replace('@', '-').replace('.', '-')}"
        # Fetch mock claims if any
        role = "Student"
        try:
            claim_doc = db.collection("mock_claims").document(uid).get()
            if claim_doc.exists:
                role = claim_doc.to_dict().get("role", "Student")
        except Exception:
            pass
            
        return {"uid": uid, "email": email, "role": role}
        
    try:
        decoded_token = auth.verify_id_token(id_token, clock_skew_seconds=60)
        return decoded_token
    except Exception as e:
        raise Exception(f"Invalid authentication token: {e}")

def set_user_role_claim(uid: str, role: str):
    if is_mock_mode:
        db.collection("mock_claims").document(uid).set({"role": role})
    else:
        auth.set_custom_user_claims(uid, {"role": role})
