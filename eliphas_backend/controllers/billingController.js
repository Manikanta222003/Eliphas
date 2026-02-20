import Billing from "../models/Billing.js";


// ADD BILLING
export const addBilling = async (req, res) => {

  try {

    // check authentication
    if (!req.user) {
      return res.status(401).json({
        message: "User not authenticated"
      });
    }

    console.log("User:", req.user);
    console.log("Billing data:", req.body);

    const billing = new Billing({

      clientName: req.body.clientName || "",
      companyName: req.body.companyName || "",
      phoneNumber: req.body.phoneNumber || "",
      vehicleNumber: req.body.vehicleNumber || "",
      challanNumber: req.body.challanNumber || "",

      loadType: req.body.loadType || "",
      fromLocation: req.body.fromLocation || "",
      toLocation: req.body.toLocation || "",
      weight: req.body.weight || "",

      billingType: req.body.billingType || "",
      billingBasis: req.body.billingBasis || "",

      companyFare: req.body.companyFare || "",
      clientFare: req.body.clientFare || "",

      dieselQuantity: req.body.dieselQuantity || "",
      dieselPrice: req.body.dieselPrice || "",

      companyLocation: req.body.companyLocation || "",

      // ensure date exists
      date: new Date(),

      createdBy: req.user.username,
      role: req.user.role

    });

    await billing.save();

    res.status(201).json({
      message: "Billing saved successfully",
      data: billing
    });

  }
  catch (error) {

    console.error("Add billing error:", error);

    res.status(500).json({
      message: error.message
    });

  }

};



// SEARCH BILLING
export const searchBilling = async (req, res) => {

  try {

    const query = req.query.query;

    if (!query) {
      return res.json([]);
    }

    const result = await Billing.find({

      $or: [

        { phoneNumber: { $regex: query, $options: "i" } },

        { vehicleNumber: { $regex: query, $options: "i" } },

        { challanNumber: { $regex: query, $options: "i" } }

      ]

    }).sort({ createdAt: -1 });

    res.json(result);

  }
  catch (error) {

    console.error("Search error:", error);

    res.status(500).json({
      message: error.message
    });

  }

};



// UPDATE BILLING
export const updateBilling = async (req, res) => {

  try {

    const updated = await Billing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Updated successfully",
      data: updated
    });

  }
  catch (error) {

    console.error("Update error:", error);

    res.status(500).json({
      message: error.message
    });

  }

};



// DELETE BILLING
export const deleteBilling = async (req, res) => {

  try {

    if (!req.user || req.user.role !== "admin") {

      return res.status(403).json({
        message: "Admin only"
      });

    }

    await Billing.findByIdAndDelete(req.params.id);

    res.json({
      message: "Deleted successfully"
    });

  }
  catch (error) {

    console.error("Delete error:", error);

    res.status(500).json({
      message: error.message
    });

  }

};
