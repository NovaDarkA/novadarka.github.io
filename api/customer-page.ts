import {route} from "../src/lib/http.js";
import {serveCustomerPage} from "../src/services/customer-page.js";
export default {fetch:route({GET:serveCustomerPage})};
