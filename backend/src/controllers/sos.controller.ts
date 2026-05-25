import { Request, Response } from "express";

import { SOSService } from "../services/sos.service";

import {
  emitSOSAlert,
  emitSOSResolved,
} from "../socket/sos.socket";

export const triggerSOS = async (
  req: Request,
  res: Response
) => {
  try {
    const result =
      await SOSService.createSOS(
        req.body
      );

    emitSOSAlert(result);

    res.status(201).json({
      success: true,
      message:
        "SOS Triggered Successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSOS = async (
  req: Request,
  res: Response
) => {
  try {
    const query: any = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.sosType) {
      query.sosType =
        req.query.sosType;
    }

    if (req.query.warehouseId) {
      query.warehouseId =
        req.query.warehouseId;
    }

    const result =
      await SOSService.getAllSOS(
        query
      );

    res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const resolveSOS = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const result =
  await SOSService.resolveSOS(
    id,
    "Admin"
  );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "SOS Not Found",
      });
    }

    emitSOSResolved(result);

    res.status(200).json({
      success: true,
      message:
        "SOS Resolved Successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};