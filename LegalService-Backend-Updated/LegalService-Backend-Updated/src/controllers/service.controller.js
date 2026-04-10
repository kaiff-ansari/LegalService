import serviceRequestModel from  "../models/serviceRequest.model.js";



const createServiceRequest = async (req, res) =>{

     const { serviceType, description, preferredDate } = req.body;


    try {

        if(!serviceType || !description || !preferredDate){
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const requestService = new serviceRequestModel({

            client:req.user.id,
            serviceType,
            description,
            preferredDate,
        })

        await requestService.save();
        res.status(201).json({
            message: "Service request created successfully",
            requestService
               
        })
    } catch (error) {
        res.status(500).json({
            message: "Error creating service request",
            error: error.message
        });
    }
   
};

const getAllServiceRequests = async (req, res) =>{

    try{

        const serviceRequests = await serviceRequestModel.find()
        .populate("client", "username email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Service requests retrieved successfully",
            total: serviceRequests.length,
            serviceRequests
        });
    } catch (error) {
        res.status(500).json({
            message: "Error retrieving service requests",
            error: error.message
        });
    }
}

const getMyRequests = async (req, res) => {
    try {
        const requests = await serviceRequestModel.find({ client: req.user.id })
            .sort({ createdAt: -1 }); 

        res.status(200).json({
            message: "Your requests fetched successfully",
            total: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching requests",
            error: error.message
        });
    }
};

const acceptServiceRequest = async (req, res) =>{

    try{

        const serviceRequest = await serviceRequestModel.findById(req.params.id);

        if(!serviceRequest){

            return res.status(404).json({
                message: "Service request not found"
            });
        }

        if(serviceRequest.status !== "Pending"){

            return res.status(400).json({
                message: "Only pending requests can be accepted"
            });
        }

        serviceRequest.status = "Accepted";
        serviceRequest.adminNote = req.body.adminNote || " ";
        await serviceRequest.save();

        res.status(200).json({
            message: "Service request accepted",
            serviceRequest
        });
    } catch (error) {
        res.status(500).json({
            message: "Error accepting service request",
            error: error.message
        });
    }
};

const rejectServiceRequest = async (req, res) =>{

    try {
        const serviceRequest = await serviceRequestModel.findById(req.params.id);

        if (!serviceRequest) {
            return res.status(404).json({
                message: "Service request not found"
            });
        }

        if (serviceRequest.status !== "Pending") {
            return res.status(400).json({
                message: "Only pending requests can be rejected"
            });
        }

        serviceRequest.status = "Rejected";
        serviceRequest.adminNote = req.body.adminNote || " ";
        await serviceRequest.save();
    } catch (error) {
        res.status(500).json({
            message: "Error rejecting service request",
            error: error.message
        });
    }

}

export default {
    createServiceRequest,
    getAllServiceRequests,
    getMyRequests,
    acceptServiceRequest,
    rejectServiceRequest
}