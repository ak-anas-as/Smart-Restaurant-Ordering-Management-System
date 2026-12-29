import { Table } from "../models/table.model.js";
import QRCode from "qrcode";

export const addTable = async (req, res) => {

    try {

        const { tableNumber } = req.body;

        if (!tableNumber) {
            return res.status(400).json({
                success: false,
                message: "Table number is required"
            });
        }

        const existing = await Table.findOne({ tableNumber });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Table already exists"
            });
        }

        const table = await Table.create({ tableNumber });

        return res.status(200).json({
            success: true,
            message: "Table added",
            table
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



export const getTableQR = async (req, res) => {
  try {
    const { tableNumber } = req.params;

    const table = await Table.findOne({ tableNumber });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found"
      });
    }

    const FRONTEND_URL = "http://127.0.0.1:5500";

    const link = `${FRONTEND_URL}/menu.html?table=${table.tableNumber}&token=${table.qrToken}`;

    const qrImage = await QRCode.toDataURL(link);

    return res.status(200).json({
      success: true,
      link,
      qrImage
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const verifyTable = async (req, res) => {
  try {
    const { table, token } = req.query;

    if (!table || !token) {
      return res.status(400).json({
        success: false,
        message: "Table and token are required"
      });
    }

    const foundTable = await Table.findOne({
      tableNumber: table,
      qrToken: token,
      isActive: true
    });

    if (!foundTable) {
      return res.status(401).json({
        success: false,
        message: "Invalid QR code"
      });
    }

    return res.status(200).json({
      success: true,
      tableNumber: foundTable.tableNumber
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const listTables = async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });

    return res.status(200).json({
      success: true,
      count: tables.length,
      tables
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const toggleTable = async (req, res) => {
  try {
    const { tableNumber } = req.params;

    const table = await Table.findOne({ tableNumber });

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found"
      });
    }

    table.isActive = !table.isActive;
    await table.save();

    return res.status(200).json({
      success: true,
      table
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};