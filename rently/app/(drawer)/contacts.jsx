import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from "react-native";

import { useEffect, useState } from "react";
import * as Contacts from "expo-contacts";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const getContacts = async () => {
    try {
      const permission =
        await Contacts.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Contact permission is required to view your contacts."
        );

        setLoading(false);
        setRefreshing(false);
        return;
      }

      const result =
        await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Emails,
          ],
        });

      setContacts(result.data);
      setFilteredContacts(result.data);
    } catch (error) {
      console.log(
        "Get contacts error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to load contacts."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getContacts();
  }, []);

  const handleSearch = (text) => {
    setSearch(text);

    const searchText =
      text.toLowerCase().trim();

    if (!searchText) {
      setFilteredContacts(contacts);
      return;
    }

    const filtered = contacts.filter(
      (contact) => {
        const name =
          contact.name?.toLowerCase() || "";

        const phone =
          contact.phoneNumbers?.[0]?.number ||
          "";

        return (
          name.includes(searchText) ||
          phone.includes(searchText)
        );
      }
    );

    setFilteredContacts(filtered);
  };

  const refreshContacts = () => {
    setRefreshing(true);
    getContacts();
  };

  const getInitial = (name) => {
    if (!name) {
      return "?";
    }

    return name
      .trim()
      .charAt(0)
      .toUpperCase();
  };

  const copyNumber = async (number) => {
    try {
      await Clipboard.setStringAsync(number);

      Alert.alert(
        "Copied",
        "Phone number copied to clipboard."
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to copy phone number."
      );
    }
  };

  const callContact = async (number) => {
    if (!number) {
      Alert.alert(
        "No Number",
        "This contact does not have a phone number."
      );

      return;
    }

    const phoneUrl = `tel:${number}`;

    try {
      await Linking.openURL(phoneUrl);
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to open phone app."
      );
    }
  };

  const emailContact = async (email) => {
    if (!email) {
      Alert.alert(
        "No Email",
        "This contact does not have an email address."
      );

      return;
    }

    try {
      await Linking.openURL(
        `mailto:${email}`
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to open email app."
      );
    }
  };

  const openContact = async (contact) => {
    try {
      if (contact.id) {
        await Contacts.presentContactAsync(
          contact.id
        );
      }
    } catch (error) {
      console.log(
        "Open contact error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to open contact."
      );
    }
  };

  const addContact = async () => {
    try {
      await Contacts.presentFormAsync();
      getContacts();
    } catch (error) {
      console.log(
        "Add contact error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to open contact form."
      );
    }
  };

  const editContact = async (contact) => {
    try {
      await Contacts.presentFormAsync(
        contact.id
      );

      getContacts();
    } catch (error) {
      console.log(
        "Edit contact error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to edit contact."
      );
    }
  };

  const deleteContact = (contact) => {
    Alert.alert(
      "Delete Contact",
      `Are you sure you want to delete ${
        contact.name || "this contact"
      }?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },

        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            try {
              await Contacts.removeContactAsync(
                contact.id
              );

              setContacts((current) =>
                current.filter(
                  (item) =>
                    item.id !== contact.id
                )
              );

              setFilteredContacts((current) =>
                current.filter(
                  (item) =>
                    item.id !== contact.id
                )
              );

              Alert.alert(
                "Deleted",
                "Contact deleted successfully."
              );
            } catch (error) {
              console.log(
                "Delete contact error:",
                error
              );

              Alert.alert(
                "Error",
                "Unable to delete contact."
              );
            }
          },
        },
      ]
    );
  };

  const showContactOptions = (contact) => {
    const number =
      contact.phoneNumbers?.[0]?.number;

    const email =
      contact.emails?.[0]?.email;

    Alert.alert(
      contact.name || "Contact",
      "Choose an action",
      [
        {
          text: "Call",
          onPress: () =>
            callContact(number),
        },

        {
          text: "Copy Number",
          onPress: () => {
            if (number) {
              copyNumber(number);
            } else {
              Alert.alert(
                "No Number",
                "This contact has no phone number."
              );
            }
          },
        },

        {
          text: "Email",
          onPress: () =>
            emailContact(email),
        },

        {
          text: "View / Open",
          onPress: () =>
            openContact(contact),
        },

        {
          text: "Edit",
          onPress: () =>
            editContact(contact),
        },

        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            deleteContact(contact),
        },

        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  const renderContact = ({ item }) => {
    const number =
      item.phoneNumbers?.[0]?.number;

    const email =
      item.emails?.[0]?.email;

    return (
      <Pressable
        style={styles.contactCard}
        onPress={() =>
          showContactOptions(item)
        }
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitial(item.name)}
          </Text>
        </View>

        <View style={styles.contactInfo}>
          <Text
            style={styles.contactName}
            numberOfLines={1}
          >
            {item.name || "Unnamed Contact"}
          </Text>

          <Text
            style={styles.phone}
            numberOfLines={1}
          >
            {number || "No Number"}
          </Text>

          {email ? (
            <Text
              style={styles.email}
              numberOfLines={1}
            >
              {email}
            </Text>
          ) : null}
        </View>

        <Pressable
          style={styles.copyButton}
          onPress={() => {
            if (number) {
              copyNumber(number);
            } else {
              Alert.alert(
                "No Number",
                "This contact has no phone number."
              );
            }
          }}
        >
          <Text style={styles.copyText}>
            Copy
          </Text>
        </Pressable>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#5C4033"
        />

        <Text style={styles.loadingText}>
          Loading contacts...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Contacts
          </Text>

          <Text style={styles.subtitle}>
            {contacts.length} contacts found
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={addContact}
        >
          <Text style={styles.addText}>
            + Add
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>
          🔍
        </Text>

        <TextInput
          value={search}
          onChangeText={handleSearch}
          placeholder="Search contacts..."
          placeholderTextColor="#9B8A80"
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredContacts}
        keyExtractor={(item) =>
          item.id
        }
        renderItem={renderContact}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshContacts}
          />
        }
        contentContainerStyle={
          filteredContacts.length === 0
            ? styles.emptyContainer
            : styles.list
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              👥
            </Text>

            <Text style={styles.emptyTitle}>
              {search
                ? "No Contacts Found"
                : "No Contacts"}
            </Text>

            <Text style={styles.emptyText}>
              {search
                ? "Try searching with a different name or number."
                : "Add a contact to get started."}
            </Text>

            {!search && (
              <Pressable
                style={styles.emptyButton}
                onPress={addContact}
              >
                <Text
                  style={
                    styles.emptyButtonText
                  }
                >
                  Add Contact
                </Text>
              </Pressable>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
  },

  header: {
    padding: 20,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    color: "#4A3428",
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 13,
    marginTop: 4,
  },

  addButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 9,
  },

  addText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  searchBox: {
    marginHorizontal: 20,
    marginBottom: 10,
    height: 48,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },

  searchIcon: {
    fontSize: 16,
  },

  searchInput: {
    flex: 1,
    color: "#4A3428",
    fontSize: 14,
    marginLeft: 8,
  },

  list: {
    padding: 20,
    paddingTop: 5,
    paddingBottom: 30,
  },

  contactCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 47,
    height: 47,
    borderRadius: 24,
    backgroundColor: "#E9DED6",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#5C4033",
    fontSize: 18,
    fontWeight: "700",
  },

  contactInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },

  contactName: {
    color: "#4A3428",
    fontSize: 15,
    fontWeight: "700",
  },

  phone: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 4,
  },

  email: {
    color: "#9B8A80",
    fontSize: 11,
    marginTop: 2,
  },

  copyButton: {
    backgroundColor: "#F1E9E4",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 7,
  },

  copyText: {
    color: "#5C4033",
    fontSize: 11,
    fontWeight: "600",
  },

  loading: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#806B5E",
    marginTop: 10,
  },

  emptyContainer: {
    flexGrow: 1,
    padding: 20,
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 50,
    marginBottom: 15,
  },

  emptyTitle: {
    color: "#4A3428",
    fontSize: 20,
    fontWeight: "700",
  },

  emptyText: {
    color: "#806B5E",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 7,
  },

  emptyButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 9,
    marginTop: 18,
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});