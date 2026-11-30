import { Drawer } from "expo-router/drawer";

export default function DrawerLayout() {
  return (
    <Drawer>
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: "Home",
          title: "RentProof",
        }}
      />

      <Drawer.Screen
        name="contacts"
        options={{
          drawerLabel: "Contacts",
          title: "Contacts",
        }}
      />

      <Drawer.Screen
        name="settings"
        options={{
          drawerLabel: "Settings",
          title: "Settings",
        }}
      />

      <Drawer.Screen
        name="about"
        options={{
          drawerLabel: "About",
          title: "About RentProof",
        }}
      />
    </Drawer>
  );
}