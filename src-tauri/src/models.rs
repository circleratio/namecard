use serde::Serialize;

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct NamecardEntry {
    pub name: String,
    pub company: String,
    pub department: String,
    pub position: String,
    pub email: String,
    pub phone: String,
    pub image_path: String,
    pub registered_date: String,
}
