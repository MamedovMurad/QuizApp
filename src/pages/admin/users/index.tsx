import { useEffect, useState } from "react";
import { Table, Drawer, Spin, Tag, Button } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { getUserPackage, getUsers } from "../../../api/auth";

interface User {
  id: number;
  name: string;
  email: string;
  is_admin: number;
  created_at: string;
}

interface UserPackage {
  id: number;
  package_id: number;
  limit: number;
  user_limit: number;
  status: string;
  price: number;
  expired_at: string;
}

export default function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userPackages, setUserPackages] = useState<UserPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(false);

  // ✅ Load all users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load packages for a specific user
  const handleOpenDrawer = async (user: User) => {
    setSelectedUser(user);
    setDrawerOpen(true);
    setPackagesLoading(true);
    try {
      const res = await getUserPackage(user.id);
      setUserPackages(res.data);
    } finally {
      setPackagesLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ User table columns
  const columns = [
    {
      title: "Ad Soyad",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Admin",
      dataIndex: "is_admin",
      key: "is_admin",
      render: (v: number) =>
        v ? <Tag color="blue">Super Admin</Tag> : <Tag color="default">İstifadəçi</Tag>,
    },
    {
      title: "Tarix",
      dataIndex: "created_at",
      key: "created_at",
      render: (v: string) => new Date(v).toLocaleDateString(),
    },
    {
      title: "Əməliyyat",
      key: "action",
      render: (_: any, record: User) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => handleOpenDrawer(record)}
        >
          Bax
        </Button>
      ),
    },
  ];

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm">
      <h1 className="text-2xl font-semibold mb-4">İstifadəçilər</h1>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      {/* ✅ Drawer for User Packages */}
      <Drawer
        title={
          selectedUser
            ? `${selectedUser.name} - Paketləri`
            : "İstifadəçi Paketləri"
        }
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={600}
      >
        {packagesLoading ? (
          <div className="flex justify-center items-center h-40">
            <Spin />
          </div>
        ) : userPackages.length === 0 ? (
          <p className="text-gray-500 text-center">Paket tapılmadı.</p>
        ) : (
          <div className="space-y-4">
            {userPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="border rounded-xl p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">
                    Paket ID: <b>{pkg.package_id}</b>
                  </span>
                  <Tag
                    color={
                      pkg.status === "active"
                        ? "green"
                        : pkg.status === "expired"
                        ? "red"
                        : "default"
                    }
                  >
                    {pkg.status}
                  </Tag>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                  <div>Limit: {pkg.limit}</div>
                  <div>İstifadəçi Limit: {pkg.user_limit}</div>
                  <div>Qiymət: {pkg.price} ₼</div>
                  <div>Bitmə tarixi: {pkg.expired_at}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
}
